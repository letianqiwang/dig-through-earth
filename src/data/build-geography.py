"""Build from Natural Earth v5.1.2 GeoJSON files in the supplied directory."""
import json
import sys
from pathlib import Path

source = Path(sys.argv[1])
rows = []
for layer, kind in [('50m_admin_0_map_units', 'Land'), ('50m_lakes', 'Lake'),
                    ('50m_ocean', 'Ocean'), ('10m_geography_marine_polys', 'Name')]:
    features = json.loads((source / f'ne_{layer}.geojson').read_text())['features']
    if kind == 'Land':
        # The 1:50m map displaces the Shenzhen/Hong Kong boundary near the city center.
        detail = {'China', 'Hong Kong S.A.R.', 'Macao S.A.R.'}
        fine = json.loads((source / 'ne_10m_admin_0_map_units.geojson').read_text())['features']
        features = [f for f in features if f['properties']['ADMIN'] not in detail]
        features.extend(f for f in fine if f['properties']['ADMIN'] in detail)
    for feature in features:
        p, geo = feature['properties'], feature['geometry']
        country = continent = None
        if kind == 'Name':
            if p['featurecla'] != 'ocean':
                continue
            country = p['name'].title()
        if kind == 'Land':
            if p['TYPE'] not in ('Indeterminate', 'Disputed'):
                country = p['ADMIN']
            continent = p['CONTINENT']
            if continent == 'Seven seas (open ocean)':
                continent = None
        polygons = geo['coordinates'] if geo['type'] == 'MultiPolygon' else [geo['coordinates']]
        for polygon in polygons:
            rings = []
            for ring in polygon:
                x = y = 0
                deltas = []
                for lon, lat in ring:
                    xx, yy = round(lon * 1000), round(lat * 1000)
                    deltas.extend([xx - x, yy - y])
                    x, y = xx, yy
                rings.append(deltas)
            xs, ys = zip(*polygon[0])
            rows.append([kind, country, continent, [min(xs), min(ys), max(xs), max(ys)], rings])
Path(__file__).with_name('geography.json').write_text(json.dumps(rows, separators=(',', ':')))
