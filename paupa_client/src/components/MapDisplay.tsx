import type { LatLng } from "leaflet";
import { MapContainer, Marker, TileLayer } from "react-leaflet";

interface MapDisplayProps
{
    MapPosition : LatLng
}

export default function MapDisplay(props : MapDisplayProps)
{
    return (
        <>
        <MapContainer style={{width: "80%", height: "50vh", zIndex: 1}} center={props.MapPosition} zoom={13}>
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={props.MapPosition} />
        </MapContainer>
        </>
    )
} 