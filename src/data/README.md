# Offline geographic boundaries

The map uses [Natural Earth vector v5.1.2](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson), distributed in the [public domain](https://www.naturalearthdata.com/about/terms-of-use/). Download the following GeoJSON layers from that release into one directory, then run `python3 src/data/build-geography.py DIRECTORY` to regenerate the local asset.

- 1:50m admin-0 map units, ocean and lakes.
- 1:10m admin-0 map units for China, Hong Kong and Macao to resolve the boundary near Shenzhen.
- 1:10m geography marine polygons, retaining only features classified as oceans.

Polygon rings keep holes and use delta-coded integer thousandths of a degree. Only geographic data vertices are quantized. Boundaries and coastlines are generalized for cartography. Small islands, inland waters, transcontinental countries and disputed areas may be omitted or represented at map-unit level. Names and continents reflect the source dataset. Ocean names require both mapped ocean water and a named marine polygon. A point on a lake, close to a mapped boundary, or in conflicting land/ocean coverage returns “Unknown region.”
