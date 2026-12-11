module Api
  class BaseController < ActionController::API
    rate_limit to: 240, within: 1.minute, with: -> { render json: { error: "rate limit: 240 requests a minute" }, status: :too_many_requests }
    rescue_from GeoLookup::Invalid do |e|
      render json: { error: e.message }, status: :unprocessable_entity
    end
  end
end
