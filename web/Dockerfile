# A Rails app needs a server, unlike the static sites on Shadw. Build from the repo root:
#   docker build -f web/Dockerfile -t reversegeo .
#   docker run -p 3000:3000 -e SECRET_KEY_BASE=$(openssl rand -hex 64) reversegeo
FROM ruby:3.3-slim
RUN apt-get update -qq && apt-get install -y --no-install-recommends build-essential libgeos-dev libyaml-dev && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY . /app
WORKDIR /app/web
ENV RAILS_ENV=production RAILS_LOG_TO_STDOUT=1 RAILS_SERVE_STATIC_FILES=1
RUN bundle config set --local without 'development test' && bundle install && SECRET_KEY_BASE=precompile bin/rails assets:precompile
EXPOSE 3000
CMD ["bin/rails", "server", "-b", "0.0.0.0", "-p", "3000"]
