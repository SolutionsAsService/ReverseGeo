# ReverseGeo web app, built from the repository root.
#
# Shadw builds a repo that has a Dockerfile with podman on the host and runs the image as a container, taking
# the port from EXPOSE (or ENV PORT). Podman runs short-name-mode=enforcing, so every FROM is fully qualified.
#
# Local:  docker build -t reversegeo . && docker run --rm -p 3000:3000 reversegeo
FROM docker.io/library/ruby:3.3-slim

# libgeos is what the gem's polygon tests run on; build-essential/libyaml compile the native gems.
RUN apt-get update -qq \
 && apt-get install -y --no-install-recommends build-essential libgeos-dev libyaml-dev curl \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY . /app
WORKDIR /app/web

ENV RAILS_ENV=production \
    RAILS_LOG_TO_STDOUT=1 \
    RAILS_SERVE_STATIC_FILES=1 \
    BUNDLE_WITHOUT="development:test" \
    PORT=3000
RUN bundle install --jobs 4 \
 && SECRET_KEY_BASE=precompile bin/rails assets:precompile \
 && useradd --system --no-create-home rails \
 && chown -R rails /app/web/log /app/web/tmp

USER rails
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD curl -fsS "http://127.0.0.1:${PORT}/up" || exit 1
CMD ["sh", "-c", "exec bin/rails server -b 0.0.0.0 -p ${PORT}"]
