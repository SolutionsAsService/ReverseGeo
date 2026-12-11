class PagesController < ApplicationController
  SAMPLES = [
    ["Vienna", 48.2206849, 16.3800599], ["Tokyo", 35.68, 139.69], ["Cape Town", -33.92, 18.42], ["São Paulo", -23.55, -46.63],
    ["Sydney", -33.87, 151.21], ["Reykjavik", 64.15, -21.94], ["Nairobi", -1.29, 36.82], ["Mid-Atlantic", 0.0, -30.0], ["Open ocean", -45.0, -140.0]
  ].freeze

  def home
    @samples = SAMPLES.map { |n, la, ln| r = GeoLookup.call(lat: la, lng: ln); { name: n, lat: la, lng: ln, iso: r.iso_a3, zone: r.zone } }
    @facts = GeoLookup.facts
  end

  def batch; end
  def docs; @example = GeoLookup.call(lat: 48.2206849, lng: 16.3800599).to_h; end
  def about; @facts = GeoLookup.facts; end
end
