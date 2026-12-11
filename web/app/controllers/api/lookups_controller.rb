module Api
  class LookupsController < BaseController
    MAX_POINTS = 500

    # GET /api/lookup?lat=48.22&lng=16.38
    def show
      render json: GeoLookup.call(lat: params[:lat], lng: params[:lng]).to_h
    end

    def preflight
      response.set_header("Access-Control-Allow-Methods", "POST, OPTIONS")
      response.set_header("Access-Control-Allow-Headers", "Content-Type")
      head :no_content
    end

    # POST /api/lookups  {"points":[{"lat":48.22,"lng":16.38}, ...]}  (up to 500)
    def create
      points = params[:points]
      return render(json: { error: "points must be an array" }, status: :unprocessable_entity) unless points.is_a?(Array)
      return render(json: { error: "at most #{MAX_POINTS} points per request" }, status: :unprocessable_entity) if points.size > MAX_POINTS
      results = points.map do |pt|
        pt = pt.respond_to?(:permit) ? pt.permit(:lat, :lng) : {}
        GeoLookup.call(lat: pt[:lat], lng: pt[:lng]).to_h
      rescue GeoLookup::Invalid => e
        { lat: pt[:lat], lng: pt[:lng], error: e.message }
      end
      render json: { count: results.size, results: results }
    end
  end
end
