/**
 * Complete India Cities Dataset Utility
 * Comprehensive list of all cities in India, state by state
 * Includes major cities, smaller towns, and district headquarters
 */

class IndiaCitiesDataset {
    constructor() {
        this.isLoaded = false;
        this.citiesData = {};
        this.allCities = [];
        this.stateList = [];
    }

    /**
     * Load all city data from JSON files
     */
    async loadData() {
        try {
            const files = [
                'india-cities-dataset.json',
                'india-cities-dataset-part2.json', 
                'india-cities-dataset-part3.json',
                'india-cities-dataset-part4.json',
                'india-cities-dataset-part5.json'
            ];

            for (const file of files) {
                const response = await fetch(file);
                const data = await response.json();
                this.citiesData = { ...this.citiesData, ...data };
            }

            this.processData();
            this.isLoaded = true;
            console.log('✅ India Cities Dataset loaded successfully');
            console.log(`📊 Total States/UTs: ${this.getStatesCount()}`);
            console.log(`🏙️ Total Cities: ${this.getCitiesCount()}`);
            
        } catch (error) {
            console.error('❌ Error loading cities data:', error);
        }
    }

    /**
     * Process loaded data for easy access
     */
    processData() {
        this.stateList = Object.keys(this.citiesData).sort();
        this.allCities = [];
        
        for (const state in this.citiesData) {
            for (const city of this.citiesData[state]) {
                this.allCities.push({
                    city: city,
                    state: state,
                    id: `${state.toLowerCase().replace(/\s+/g, '_')}_${city.toLowerCase().replace(/\s+/g, '_')}`
                });
            }
        }
    }

    /**
     * Get all states/UTs
     */
    getStates() {
        return this.stateList;
    }

    /**
     * Get cities for a specific state
     */
    getCitiesByState(state) {
        return this.citiesData[state] || [];
    }

    /**
     * Search cities by name (case-insensitive, partial match)
     */
    searchCities(query) {
        if (!query || query.length < 2) return [];
        
        const searchTerm = query.toLowerCase();
        return this.allCities.filter(item => 
            item.city.toLowerCase().includes(searchTerm)
        );
    }

    /**
     * Search cities by state and city name
     */
    searchCitiesInState(state, query) {
        const stateCities = this.getCitiesByState(state);
        if (!query || query.length < 2) return stateCities.map(city => ({ city, state }));
        
        const searchTerm = query.toLowerCase();
        return stateCities
            .filter(city => city.toLowerCase().includes(searchTerm))
            .map(city => ({ city, state }));
    }

    /**
     * Get cities starting with specific letter
     */
    getCitiesByLetter(letter) {
        const searchLetter = letter.toLowerCase();
        return this.allCities.filter(item => 
            item.city.toLowerCase().startsWith(searchLetter)
        );
    }

    /**
     * Get random cities (useful for suggestions)
     */
    getRandomCities(count = 10) {
        const shuffled = [...this.allCities].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    /**
     * Get total number of states/UTs
     */
    getStatesCount() {
        return this.stateList.length;
    }

    /**
     * Get total number of cities
     */
    getCitiesCount() {
        return this.allCities.length;
    }

    /**
     * Validate if a city exists
     */
    cityExists(cityName, stateName = null) {
        if (stateName) {
            const stateCities = this.getCitiesByState(stateName);
            return stateCities.some(city => 
                city.toLowerCase() === cityName.toLowerCase()
            );
        }
        
        return this.allCities.some(item => 
            item.city.toLowerCase() === cityName.toLowerCase()
        );
    }

    /**
     * Get state for a specific city (returns first match if multiple states have same city name)
     */
    getStateForCity(cityName) {
        const matches = this.allCities.filter(item => 
            item.city.toLowerCase() === cityName.toLowerCase()
        );
        return matches.length > 0 ? matches[0].state : null;
    }

    /**
     * Get all states that have a city with the given name
     */
    getAllStatesForCity(cityName) {
        return this.allCities
            .filter(item => item.city.toLowerCase() === cityName.toLowerCase())
            .map(item => item.state);
    }

    /**
     * Export data for specific state as JSON
     */
    exportStateData(state) {
        return {
            state: state,
            cities: this.getCitiesByState(state),
            count: this.getCitiesByState(state).length
        };
    }

    /**
     * Export complete dataset as JSON
     */
    exportAllData() {
        return {
            metadata: {
                totalStates: this.getStatesCount(),
                totalCities: this.getCitiesCount(),
                generatedAt: new Date().toISOString()
            },
            data: this.citiesData
        };
    }

    /**
     * Get statistics about the dataset
     */
    getStatistics() {
        const stats = {
            totalStates: this.getStatesCount(),
            totalCities: this.getCitiesCount(),
            citiesPerState: {}
        };

        for (const state of this.stateList) {
            stats.citiesPerState[state] = this.getCitiesByState(state).length;
        }

        // Sort states by city count
        const sortedStates = Object.entries(stats.citiesPerState)
            .sort(([,a], [,b]) => b - a)
            .reduce((r, [k, v]) => ({ ...r, [k]: v }), {});

        stats.citiesPerState = sortedStates;
        stats.topStates = Object.entries(sortedStates).slice(0, 10);
        
        return stats;
    }
}

// Create global instance
const indiaCitiesDB = new IndiaCitiesDataset();

// Auto-load data when script is included
document.addEventListener('DOMContentLoaded', async () => {
    await indiaCitiesDB.loadData();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = IndiaCitiesDataset;
}