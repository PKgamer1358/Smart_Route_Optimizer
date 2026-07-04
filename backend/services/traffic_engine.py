import time
import random
import threading
from typing import Dict

# Traffic multipliers
TRAFFIC_MULTIPLIERS = {
    'LOW': 1.0,
    'MEDIUM': 1.3,
    'HIGH': 1.7,
    'SEVERE': 2.5
}

# Simple flag to control background thread
_simulation_running = False
_simulation_thread = None

def start_traffic_simulation(graph_manager, interval_seconds=15):
    """
    Starts a background thread that randomizes traffic levels on the road network.
    """
    global _simulation_running, _simulation_thread
    if _simulation_running:
        return

    _simulation_running = True
    
    def run_simulation():
        print("Traffic simulation background thread started.")
        while _simulation_running:
            # Sleep first, then randomize
            time.sleep(interval_seconds)
            try:
                # Randomize traffic on 20-30% of edges
                edges = graph_manager.get_edges()
                num_to_change = max(1, int(len(edges) * 0.25))
                edges_to_change = random.sample(edges, num_to_change)
                
                levels = ['LOW', 'MEDIUM', 'HIGH', 'SEVERE']
                weights = [0.50, 0.30, 0.15, 0.05] # Probability distribution
                
                for edge in edges_to_change:
                    u = edge['source']
                    v = edge['destination']
                    new_level = random.choices(levels, weights=weights)[0]
                    graph_manager.update_traffic(u, v, new_level)
                    
                print(f"Traffic simulation: updated traffic on {num_to_change} roads.")
            except Exception as e:
                print(f"Error in traffic simulation: {e}")

    _simulation_thread = threading.Thread(target=run_simulation, daemon=True)
    _simulation_thread.start()

def stop_traffic_simulation():
    global _simulation_running
    _simulation_running = False
