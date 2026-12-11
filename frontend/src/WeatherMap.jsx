
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const locationIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function WeatherMap({
  latitude,
  longitude,
  city,
  precipitationProbability,
  forecastDate,
  windSpeed
}) {
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number"
  ) {
    return <p>Map coordinates are unavailable.</p>;
  }

  return (
    <div className="weather-map">
      <MapContainer
        center={[latitude, longitude]}
        zoom={10}
        scrollWheelZoom={false}
        style={{ height: "380px", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

     <Circle
  center={[latitude, longitude]}
  radius={3000}
  pathOptions={{
    color: "#38bdf8",
    fillColor: "#38bdf8",
    fillOpacity: 0.2
  }}
/>

<Marker
  position={[latitude, longitude]}
  icon={locationIcon}
>
 <Popup>
  <strong>{city}</strong>
  <br />
  Weather data location
  <br />
  Forecast date: {forecastDate || "Unavailable"}
  <br />
  Precipitation probability:{" "}
  {typeof precipitationProbability === "number"
    ? `${precipitationProbability}%`
    : "Unavailable"}
  <br />
  Wind speed:{" "}
  {typeof windSpeed === "number"
    ? `${windSpeed} km/h`
    : "Unavailable"}
</Popup>
</Marker>
      </MapContainer>
    </div>
  );
}

export default WeatherMap;
