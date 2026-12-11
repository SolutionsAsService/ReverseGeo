# One shared ReverseGeo (the gem loads about 6.5 MB of polygons), guarded by a mutex.
class GeoLookup
  Result = Struct.new(:lat, :lng, :iso_a3, :name, :zone, keyword_init: true) do
    def to_h = { lat: lat, lng: lng, iso_a3: iso_a3, name: name, zone: zone }
  end
  class Invalid < StandardError; end

  LOCK = Mutex.new       # serialises queries
  LOAD_LOCK = Mutex.new  # serialises the one-time load

  def self.geo
    @geo ||= LOAD_LOCK.synchronize { @geo || ReverseGeo.new }
  end

  def self.zone_kind(name)
    return "none" if name.nil?
    return "conflict_zone" if name.start_with?("Conflict zone")
    return "joint_regime" if name.start_with?("Joint regime")
    "sovereign"
  end

  def self.call(lat:, lng:)
    lat = Float(lat, exception: false); lng = Float(lng, exception: false)
    raise Invalid, "lat and lng must be numbers" if lat.nil? || lng.nil? || !lat.finite? || !lng.finite?
    raise Invalid, "lat must be between -90 and 90" unless lat.between?(-90, 90)
    raise Invalid, "lng must be between -180 and 180" unless lng.between?(-180, 180)
    iso, name = LOCK.synchronize { [geo.country_code(lat: lat, lng: lng), geo.country(lat: lat, lng: lng)] }
    Result.new(lat: lat, lng: lng, iso_a3: iso, name: name, zone: zone_kind(name))
  end

  def self.facts
    @facts ||= JSON.parse(Rails.root.join("config/map_facts.json").read, symbolize_names: true)
  end
end
