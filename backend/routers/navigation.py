"""Navigation Router - Route generation, GPS location, directions."""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List
from middleware.auth import get_current_user

router = APIRouter()

class NavigationRequest(BaseModel):
    destination: str
    current_location: Optional[dict] = None

class RouteStep(BaseModel):
    instruction: str
    distance_meters: float
    direction: str

class NavigationResponse(BaseModel):
    destination: str
    total_distance_meters: float
    estimated_time_minutes: float
    steps: List[RouteStep]
    speakable_instruction: str

@router.post("/generate-route", response_model=NavigationResponse)
async def generate_route(request: NavigationRequest, user_id: str = Depends(get_current_user)):
    """Generate a navigation route to the destination."""
    dest_lower = request.destination.lower()

    routes = {
        "library": {
            "steps": [
                RouteStep(instruction="Walk straight ahead 20 meters along the main corridor.", distance_meters=20, direction="straight"),
                RouteStep(instruction="Turn left at the water fountain.", distance_meters=10, direction="left"),
                RouteStep(instruction="Continue straight for 30 meters past the study area.", distance_meters=30, direction="straight"),
                RouteStep(instruction="Take the elevator to the second floor.", distance_meters=5, direction="straight"),
                RouteStep(instruction="Exit elevator and turn right.", distance_meters=5, direction="right"),
                RouteStep(instruction="Walk straight 40 meters. Library entrance is on your left.", distance_meters=40, direction="straight"),
                RouteStep(instruction="Turn left and enter through the automatic doors.", distance_meters=5, direction="left"),
            ],
        },
        "cafeteria": {
            "steps": [
                RouteStep(instruction="Walk straight 20 meters toward the main lobby.", distance_meters=20, direction="straight"),
                RouteStep(instruction="Turn right at the lobby and follow the right wall.", distance_meters=15, direction="right"),
                RouteStep(instruction="Continue straight for 30 meters past the seating area.", distance_meters=30, direction="straight"),
                RouteStep(instruction="Turn left. The cafeteria entrance is straight ahead 10 meters.", distance_meters=10, direction="left"),
                RouteStep(instruction="Walk straight ahead and enter the cafeteria.", distance_meters=5, direction="straight"),
            ],
        },
        "hospital": {
            "steps": [
                RouteStep(instruction="Exit the building and turn right onto the main sidewalk.", distance_meters=10, direction="right"),
                RouteStep(instruction="Walk straight for 50 meters along the sidewalk.", distance_meters=50, direction="straight"),
                RouteStep(instruction="Cross the street at the pedestrian crosswalk.", distance_meters=15, direction="straight"),
                RouteStep(instruction="Continue straight for 80 meters past the bus stop.", distance_meters=80, direction="straight"),
                RouteStep(instruction="Turn left at the corner onto Health Boulevard.", distance_meters=10, direction="left"),
                RouteStep(instruction="Walk straight 100 meters. Hospital entrance is on your right.", distance_meters=100, direction="straight"),
                RouteStep(instruction="Turn right and enter through the main hospital entrance.", distance_meters=10, direction="right"),
            ],
        },
        "restroom": {
            "steps": [
                RouteStep(instruction="Walk straight 15 meters down the corridor.", distance_meters=15, direction="straight"),
                RouteStep(instruction="Restrooms are on your right.", distance_meters=5, direction="right"),
            ],
        },
        "pharmacy": {
            "steps": [
                RouteStep(instruction="Walk straight 25 meters toward the street corner.", distance_meters=25, direction="straight"),
                RouteStep(instruction="Turn right and walk 40 meters.", distance_meters=40, direction="right"),
                RouteStep(instruction="Continue straight for 30 meters. Pharmacy is on your left.", distance_meters=30, direction="straight"),
                RouteStep(instruction="Turn left and enter through the automatic door.", distance_meters=5, direction="left"),
            ],
        },
        "park": {
            "steps": [
                RouteStep(instruction="Walk straight 30 meters toward the park entrance gate.", distance_meters=30, direction="straight"),
                RouteStep(instruction="Turn right onto the paved walking path.", distance_meters=10, direction="right"),
                RouteStep(instruction="Follow the path for 60 meters. Benches are on your left.", distance_meters=60, direction="straight"),
                RouteStep(instruction="The main garden area is straight ahead 20 meters.", distance_meters=20, direction="straight"),
            ],
        },
    }

    route = None
    for key, value in routes.items():
        if key in dest_lower:
            route = value
            break

    if not route:
        route = {
            "steps": [
                RouteStep(instruction="Walk straight ahead 20 meters.", distance_meters=20, direction="straight"),
                RouteStep(instruction="Turn left at the intersection.", distance_meters=15, direction="left"),
                RouteStep(instruction="Continue straight for 40 meters.", distance_meters=40, direction="straight"),
                RouteStep(instruction=f"{request.destination} is on your right. Turn right and proceed 10 meters.", distance_meters=10, direction="right"),
            ],
        }

    total_distance = sum(step.distance_meters for step in route["steps"])
    estimated_time = round(total_distance / 80 * 60, 1)

    return NavigationResponse(
        destination=request.destination,
        total_distance_meters=total_distance,
        estimated_time_minutes=estimated_time,
        steps=route["steps"],
        speakable_instruction=f"Starting navigation to {request.destination}. Total distance {int(total_distance)} meters. Estimated time {int(estimated_time)} minutes.",
    )
