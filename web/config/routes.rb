Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    get "lookup", to: "lookups#show"
    post "lookups", to: "lookups#create"
    match "lookups", to: "lookups#preflight", via: :options
  end

  root "pages#home"
  get "batch", to: "pages#batch"
  get "api", to: "pages#docs", as: :docs
  get "about", to: "pages#about"
end
