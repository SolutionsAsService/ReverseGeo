module Api
  class BaseController < ActionController::API
    rate_limit to: 240, within: 1.minute, with: -> { render json: { error: "rate limit: 240 requests a minute" }, status: :too_many_requests }
    # The data never changes between deploys, so answers are cacheable, and any site may call the API from a browser.
    after_action { response.set_header("Access-Control-Allow-Origin", "*"); response.set_header("Cache-Control", "public, max-age=86400") if request.get? && response.successful? }
    rescue_from GeoLookup::Invalid do |e|
      render json: { error: e.message }, status: :unprocessable_entity
    end
  end
end
