#!/usr/bin/env python3
"""
A simple Python script demonstrating basic functionality.
"""

import random
import datetime

def greet_user(name):
    """Greet the user with a personalized message."""
    current_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    return f"Hello {name}! Welcome on {current_time}"

def generate_random_numbers(count, min_val=1, max_val=100):
    """Generate a list of random numbers."""
    return [random.randint(min_val, max_val) for _ in range(count)]

def calculate_stats(numbers):
    """Calculate basic statistics for a list of numbers."""
    if not numbers:
        return {"count": 0, "sum": 0, "average": 0, "min": 0, "max": 0}
    
    return {
        "count": len(numbers),
        "sum": sum(numbers),
        "average": sum(numbers) / len(numbers),
        "min": min(numbers),
        "max": max(numbers)
    }

def main():
    """Main function to demonstrate the script."""
    print("=== Python Example Script ===")
    
    # Greeting
    name = input("Enter your name: ")
    print(greet_user(name))
    
    # Generate random numbers
    numbers = generate_random_numbers(10)
    print(f"\nGenerated numbers: {numbers}")
    
    # Calculate and display statistics
    stats = calculate_stats(numbers)
    print("\nStatistics:")
    for key, value in stats.items():
        print(f"  {key.capitalize()}: {value}")

if __name__ == "__main__":
    main()
