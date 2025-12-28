import { LatLng, type LatLngExpression } from "leaflet";
import { useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from "react-leaflet";

interface MapPointerSubcomponentProps {
    OnMoveMap : (position : LatLngExpression) => void
}

interface MapPointerProps {
    OnMoveMap : (position : LatLngExpression) => void
}

export default function MapPointer(props : MapPointerProps)
{
    const [markerPosition, setMarkerPosition] = useState<LatLngExpression>([51.505, -0.09]);

    const updateValues = (position : LatLngExpression) => {
        setMarkerPosition(position);
        props.OnMoveMap(position);
    }
    return (
      <>
        <MapContainer style={{ width: "100%", height: "50vh", zIndex: 1 }} center={[51.505, -0.09]} zoom={13} scrollWheelZoom={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapPointerSubcomponent OnMoveMap={updateValues}/>
          <Marker position={markerPosition}>
            <Popup>
              A pretty CSS3 popup. <br /> Easily customizable.
            </Popup>
          </Marker>
        </MapContainer>
      </>
    );
}

function MapPointerSubcomponent(props : MapPointerSubcomponentProps)
{
  const map = useMapEvents({
    move: () => {
        props.OnMoveMap(map.getCenter());
        const test = new LatLng(-5, 0);
    }
  });

  return null;
}