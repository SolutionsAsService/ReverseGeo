# ReverseGeo ![Version](https://img.shields.io/gem/v/ReverseGeo.svg?style=flat)&nbsp;![License](https://img.shields.io/badge/license-Apache_2-green.svg?style=flat)

A gem for reverse geocoding lat/lng pairs into a 3 letter ISO country code, fully in-memory with no external service access.

Usage
------------

```ruby
require 'reverse_geo'

geo = ReverseGeo.new # Creates a ReverseGeo object which can be used for reverse geocoding (this loads map data into memory)

geo.country(lat: 48.2206849, lng: 16.3800599) # => 'AUT'
```

Web app
------------

`web/` is a Rails 8 app around the gem: a lookup page with a map, a batch page (up to 500 points), and a JSON API. The gem itself is unchanged.

```sh
cd web
bundle install          # needs libgeos-dev (apt) or geos (brew)
bin/rails server        # http://localhost:3000
bin/rails test
bundle exec rake map:build   # redraws the splash map from the gem's polygons
```

```sh
curl "http://localhost:3000/api/lookup?lat=48.2206849&lng=16.3800599"
# {"lat":48.2206849,"lng":16.3800599,"iso_a3":"AUT","name":"Austria","zone":"sovereign"}
```

`POST /api/lookups` takes `{"points":[{"lat":..,"lng":..}]}` (max 500). Open ocean answers `null`; the polygons date from 2014 and include sea zones out to 200 nautical miles.

Deploy
------------

A Rails app needs a server, so this repository has a root `Dockerfile` instead of static-site files. Shadw builds a repository that has a `Dockerfile` with podman and runs the image as a container, taking the port from `EXPOSE 3000`; the base image is fully qualified (`docker.io/library/ruby:3.3-slim`) because podman refuses short names. The container needs no secrets (a missing `SECRET_KEY_BASE` gets a random per-boot one) and uses about 100 MB. Health check: `GET /up`.

```sh
docker build -t reversegeo . && docker run --rm -p 3000:3000 reversegeo
```

The API sends `Access-Control-Allow-Origin: *` and caches single lookups for a day, so other sites can call it from the browser.

Copyright & License
------------

Copyright 2014 Goonbee

Licensed under the Apache License, Version 2.0 (the "License"); you may not use this work except in compliance with the License. You may obtain a copy of the License in the LICENSE file, or at:

http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.
