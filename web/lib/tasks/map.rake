# Draws the splash map from the gem's own polygons: bundle exec rake map:build
# Writes app/views/pages/_world_map.html.erb and config/map_facts.json. Output is committed.
require "json"

namespace :map do
  desc "Simplify the zone polygons and write the splash map partial"
  task build: :environment do
    W, H = 1000.0, 500.0
    path = Gem.loaded_specs["ReverseGeo"].full_gem_path
    factory = RGeo::Geos.factory(srid: 4326)
    fc = RGeo::GeoJSON.decode(File.read(File.join(path, "lib/reverse_geo/World-EEZ.geojson")), json_parser: :json, geo_factory: factory)
    zones = fc.map { |f| { iso: f.properties["ISO_A3"], name: f.properties["Country"], geom: f.geometry.simplify(0.12) } }
    px = ->(lng, lat) { format("%.1f %.1f", (lng + 180) / 360 * W, (90 - lat) / 180 * H) }
    ring = lambda do |r|
      pts = r.points.map { |pt| px.call(pt.x, pt.y) }.uniq
      pts.size < 3 ? "" : "M" + pts.join("L") + "Z"   # a ring that simplified to a line or point draws nothing
    end
    polys = ->(g) { g.respond_to?(:each) && g.geometry_type.type_name != "Polygon" ? g.to_a : [g] }
    # Four-tint colouring so neighbouring zones differ (greedy, by touching or overlapping).
    tint = {}
    zones.each_with_index do |z, i|
      used = (0...i).select { |j| z[:geom].intersects?(zones[j][:geom]) }.map { |j| tint[j] }
      tint[i] = (0..3).find { |t| !used.include?(t) } || 0
    end
    kind = ->(n) { n.start_with?("Conflict zone") ? "conflict" : n.start_with?("Joint regime") ? "joint" : "zone" }
    out = +%(<svg class="worldmap" id="worldmap" viewBox="0 0 1000 500" width="1000" height="500" role="img" aria-label="World map of #{zones.size} maritime and land zones. Select any point to look it up.">\n)
    grid = (-150..150).step(30).map { |l| %(M#{((l + 180) / 360.0 * W).round(1)} 0V#{H.to_i}) }.join +
           (-60..60).step(30).map { |l| %(M0 #{((90 - l) / 180.0 * H).round(1)}H#{W.to_i}) }.join
    out << %(<path class="grat" d="#{grid}"/><path class="equator" d="M0 #{H / 2}H#{W.to_i}"/>\n)
    zones.each_with_index do |z, i|
      next if z[:geom].is_empty?
      d = polys.call(z[:geom]).map { |p| ([p.exterior_ring] + p.interior_rings).map { |r| ring.call(r) }.join }.join
      next if d.empty?
      k = kind.call(z[:name])
      cls = k == "zone" ? "z t#{tint[i]}" : "z #{k}"
      out << %(<path class="#{cls}" d="#{d}"><title>#{ERB::Util.h(z[:name])}</title></path>\n)
    end
    out << "</svg>\n"
    File.write(Rails.root.join("app/views/pages/_world_map.html.erb"), out)
    npts = lambda { |g| polys.call(g).sum { |p| ([p.exterior_ring] + p.interior_rings).sum { |r| r.num_points } } }
    facts = { zones: zones.size, codes: zones.map { |z| z[:iso] }.uniq.size, kinds: zones.map { |z| kind.call(z[:name]) }.tally,
              vertices_source: fc.sum { |f| npts.call(f.geometry) }, vertices_drawn: zones.sum { |z| npts.call(z[:geom]) } }
    File.write(Rails.root.join("config/map_facts.json"), JSON.pretty_generate(facts) + "\n")
    puts "map: #{out.bytesize / 1024} KB, #{facts}"
  end
end
