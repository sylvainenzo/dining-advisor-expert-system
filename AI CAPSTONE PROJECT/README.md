# Intelligent Dining Advisor - Rule-Based Expert System

**Course:** DSA 2020 Artificial Intelligence
**Institution:** United States International University - Africa (USIU - Africa)
**Date:** August 2026

## Overview
This project is a Rule-Based Expert System that utilizes Forward Chaining to recommend restaurants based on intersecting user constraints (budget, diet, occasion, group size, and location). It was built using Python, with Streamlit handling the graphical user interface. 

As per the project requirements, this system relies entirely on Classical AI logical rules and a localized Knowledge Base. No machine learning or generative AI models were used.

## File Structure
* `app.py`: The main Python script containing the Expert System class (inference engine, evaluation rules) and the Streamlit UI components.
* `restaurants.json`: The Knowledge Base storing the factual attributes of 14 local restaurants.
* `README.md`: This documentation file.

## Prerequisites
To run this application, you must have Python 3 installed on your machine, along with the Streamlit library.

## Installation & Execution Instructions
1. Open your terminal or command prompt.
2. Navigate to the folder containing the project files.
3. (Optional but recommended) Create and activate a Python virtual environment.
4. Install the required dependency by running:
   pip install streamlit
5. Launch the application by running:
   streamlit run app.py
6. The Expert System interface will automatically open in your default web browser at `http://localhost:8501`.

## Usage
Once the interface loads, adjust the sliders and dropdown menus in the sidebar to input your constraints (the Fact Base). Click "Run Inference Engine" to execute the forward-chaining rules. The system will output a ranked list of surviving restaurants. You can expand the "View Inference Trace" dropdown on any result to see exactly which production rules fired to select or penalize that specific restaurant.