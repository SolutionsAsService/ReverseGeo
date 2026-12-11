require "test_helper"

class LookupTest < ActionDispatch::IntegrationTest
  test "vienna is AUT" do
    get "/api/lookup", params: { lat: 48.2206849, lng: 16.3800599 }
    assert_response :success
    assert_equal "AUT", response.parsed_body["iso_a3"]
    assert_equal "sovereign", response.parsed_body["zone"]
  end

  test "open ocean has no zone" do
    get "/api/lookup", params: { lat: -45, lng: -140 }
    assert_nil response.parsed_body["iso_a3"]
    assert_equal "none", response.parsed_body["zone"]
  end

  test "out of range is a 422" do
    get "/api/lookup", params: { lat: 95, lng: 0 }
    assert_response :unprocessable_entity
  end

  test "a bad pair in a batch does not fail the others" do
    post "/api/lookups", params: { points: [{ lat: 48.22, lng: 16.38 }, { lat: "x", lng: 1 }] }, as: :json
    assert_response :success
    r = response.parsed_body["results"]
    assert_equal "AUT", r[0]["iso_a3"]
    assert r[1]["error"]
  end

  test "more than 500 points is refused" do
    post "/api/lookups", params: { points: Array.new(501) { { lat: 0, lng: 0 } } }, as: :json
    assert_response :unprocessable_entity
  end

  test "the API can be called from a browser on another site" do
    get "/api/lookup", params: { lat: 48.22, lng: 16.38 }
    assert_equal "*", response.headers["Access-Control-Allow-Origin"]
    assert_match(/max-age=86400/, response.headers["Cache-Control"])
    process :options, "/api/lookups"
    assert_response :no_content
  end

  test "pages render" do
    %w[/ /batch /api /about].each { |p| get p; assert_response :success, p }
  end
end
