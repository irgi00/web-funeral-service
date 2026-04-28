import { useEffect, useState } from "react";
import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow
});

const defaultCenter = {
  lat: -6.2,
  lng: 106.8
};

const userLocationIcon = L.divIcon({
  className: "user-location-marker",
  html: "<span></span>",
  iconSize: [18, 18],
  iconAnchor: [9, 9]
});

function MapViewport({ center, routeLine, selected }) {
  const map = useMap();

  useEffect(() => {
    if (routeLine.length > 1) {
      map.fitBounds(routeLine, {
        padding: [32, 32]
      });
      return;
    }

    if (selected) {
      map.flyTo([Number(selected.latitude), Number(selected.longitude)], 13, {
        duration: 0.8
      });
      return;
    }

    map.setView([center.lat, center.lng], 11);
  }, [center.lat, center.lng, map, routeLine, selected]);

  return null;
}

function buildExternalDirectionsUrl(selected, userLocation) {
  if (!selected) {
    return "#";
  }

  const destination = `${Number(selected.latitude)},${Number(selected.longitude)}`;

  if (userLocation) {
    const origin = `${userLocation.lat},${userLocation.lng}`;
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;
}

function CemeteryMap({ cemeteries }) {
  const tileUrl = import.meta.env.VITE_MAP_TILE_URL?.trim();
  const tileAttribution = import.meta.env.VITE_MAP_ATTRIBUTION?.trim() || "&copy; OpenStreetMap contributors";
  const routingBaseUrl = import.meta.env.VITE_ROUTING_BASE_URL?.trim()?.replace(/\/+$/, "");
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [selected, setSelected] = useState(null);
  const [routeLine, setRouteLine] = useState([]);
  const [routeStatus, setRouteStatus] = useState("idle");

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError("Browser ini belum mendukung geolocation.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLocationError("");
      },
      () => {
        setLocationError("Izin lokasi belum tersedia, jadi rute internal mungkin tidak bisa dihitung.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000
      }
    );
  }, []);

  useEffect(() => {
    if (!selected) {
      setRouteLine([]);
      setRouteStatus("idle");
      return;
    }

    if (!userLocation) {
      setRouteLine([]);
      setRouteStatus(locationError ? "location-unavailable" : "location-pending");
      return;
    }

    if (!routingBaseUrl) {
      setRouteLine([]);
      setRouteStatus("routing-unconfigured");
      return;
    }

    const controller = new AbortController();
    const routeUrl =
      `${routingBaseUrl}/route/v1/driving/` +
      `${userLocation.lng},${userLocation.lat};${Number(selected.longitude)},${Number(selected.latitude)}` +
      "?overview=full&geometries=geojson";

    setRouteStatus("loading");

    fetch(routeUrl, {
      signal: controller.signal
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Routing request failed");
        }

        return response.json();
      })
      .then((payload) => {
        const coordinates = payload?.routes?.[0]?.geometry?.coordinates;

        if (!coordinates?.length) {
          throw new Error("Route geometry unavailable");
        }

        setRouteLine(coordinates.map(([lng, lat]) => [lat, lng]));
        setRouteStatus("ready");
      })
      .catch((error) => {
        if (error.name === "AbortError") {
          return;
        }

        setRouteLine([]);
        setRouteStatus("error");
      });

    return () => {
      controller.abort();
    };
  }, [locationError, routingBaseUrl, selected, userLocation]);

  useEffect(() => {
    if (!selected) {
      return;
    }

    const nextSelected = cemeteries.find((cemetery) => cemetery.id === selected.id);
    if (!nextSelected) {
      setSelected(null);
      setRouteLine([]);
      setRouteStatus("idle");
      return;
    }

    if (nextSelected !== selected) {
      setSelected(nextSelected);
    }
  }, [cemeteries, selected]);

  const center =
    userLocation ||
    (selected && {
      lat: Number(selected.latitude),
      lng: Number(selected.longitude)
    }) || {
      lat: Number(cemeteries[0]?.latitude || defaultCenter.lat),
      lng: Number(cemeteries[0]?.longitude || defaultCenter.lng)
    };

  const externalDirectionsUrl = buildExternalDirectionsUrl(selected, userLocation);

  let statusTitle = "Pilih TPU untuk melihat detail";
  let statusMessage = "Rute internal akan dihitung otomatis bila lokasi user dan layanan routing tersedia.";

  if (routeStatus === "loading") {
    statusTitle = "Menghitung rute internal";
    statusMessage = "Permintaan rute sedang dikirim ke layanan routing self-hosted.";
  } else if (routeStatus === "ready") {
    statusTitle = "Rute internal siap";
    statusMessage = "Garis rute dari lokasi user ke TPU terpilih sudah ditampilkan di peta.";
  } else if (routeStatus === "location-pending" || routeStatus === "location-unavailable") {
    statusTitle = "Lokasi user belum tersedia";
    statusMessage =
      locationError ||
      "Izinkan akses lokasi agar rute internal bisa dihitung. Anda tetap bisa membuka petunjuk arah eksternal.";
  } else if (routeStatus === "routing-unconfigured") {
    statusTitle = "Routing internal belum dikonfigurasi";
    statusMessage =
      "Isi VITE_ROUTING_BASE_URL agar garis rute bisa dihitung, atau gunakan petunjuk arah eksternal.";
  } else if (routeStatus === "error") {
    statusTitle = "Rute internal tidak tersedia";
    statusMessage =
      "Layanan routing sedang gagal dihubungi atau belum aktif. Gunakan petunjuk arah eksternal untuk lanjut navigasi.";
  }

  if (!tileUrl) {
    return (
      <div className="map-wrapper">
        <div className="map-fallback">
          <h3>Peta Leaflet belum dikonfigurasi</h3>
          <p>
            Tambahkan <code>VITE_MAP_TILE_URL</code>, opsional <code>VITE_MAP_ATTRIBUTION</code>,
            dan <code>VITE_ROUTING_BASE_URL</code> untuk menampilkan peta, marker TPU, serta rute
            internal.
          </p>
        </div>

        <div className="map-legend">
          <h3>Peta TPU & Rute</h3>
          <p>Komponen ini mendukung Leaflet, routing self-hosted, dan fallback ke petunjuk arah eksternal.</p>
          <div className="map-selection">
            <strong>Konfigurasi peta belum lengkap</strong>
            <span>Peta tidak akan ditampilkan sampai URL tile diisi.</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="map-wrapper">
      <div className="leaflet-map">
        <MapContainer center={[center.lat, center.lng]} zoom={11} scrollWheelZoom>
          <TileLayer attribution={tileAttribution} url={tileUrl} />
          <MapViewport center={center} routeLine={routeLine} selected={selected} />

          {userLocation && (
            <Marker icon={userLocationIcon} position={[userLocation.lat, userLocation.lng]}>
              <Popup>Lokasi Anda</Popup>
            </Marker>
          )}

          {cemeteries.map((cemetery) => (
            <Marker
              key={cemetery.id}
              position={[Number(cemetery.latitude), Number(cemetery.longitude)]}
              eventHandlers={{
                click: () => setSelected(cemetery)
              }}
            >
              <Popup>
                <strong>{cemetery.name}</strong>
                <br />
                {cemetery.address}
              </Popup>
            </Marker>
          ))}

          {routeLine.length > 1 && (
            <Polyline
              pathOptions={{ color: "#1f7a52", opacity: 0.85, weight: 5 }}
              positions={routeLine}
            />
          )}
        </MapContainer>
      </div>

      <div className="map-legend">
        <h3>Peta TPU & Rute</h3>
        <p>Pilih marker TPU untuk melihat detail lokasi, mencoba rute internal, atau membuka petunjuk arah eksternal.</p>
        {selected ? (
          <div className="map-selection">
            <strong>{selected.name}</strong>
            <span>{selected.address}</span>
          </div>
        ) : (
          <div className="map-selection">
            <strong>Belum ada TPU dipilih</strong>
            <span>Klik salah satu marker untuk melihat detail lokasi dan rute.</span>
          </div>
        )}

        <div className="map-status">
          <strong>{statusTitle}</strong>
          <span>{statusMessage}</span>
        </div>

        {selected && (
          <a className="ghost-button wide-button" href={externalDirectionsUrl} rel="noreferrer" target="_blank">
            Buka Petunjuk Arah
          </a>
        )}
      </div>
    </div>
  );
}

export default CemeteryMap;
