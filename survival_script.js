class SurvivalFitnessGame {
    constructor() {
        this.gameData = {
            day: 1,
            season: 'Spring',
            health: { current: 100, max: 100 },
            resources: {
                food: 0,
                protein: 0,
                medicine: 0,
                wood: 0,
                stone: 0,
                rope: 0,
                tools: 0,
                rare: 0
            },
            weather: {
                current: 'sunny',
                forecast: ['sunny', 'cloudy', 'rain']
            },
            challenges: {
                current: 'spring-prep',
                progress: 0,
                completed: []
            },
            craftedItems: {
                shelter: 0,
                preparedFood: 0,
                craftedTools: 0
            }
        };
        
        this.workoutActivities = {
            foraging: {
                name: 'Foraging Training',
                duration: 30,
                healthCost: 5,
                rewards: {
                    food: [3, 5],
                    medicine: [1, 2]
                }
            },
            shelter: {
                name: 'Shelter Building',
                duration: 45,
                healthCost: 8,
                rewards: {
                    wood: [2, 4],
                    stone: [1, 3]
                }
            },
            hunting: {
                name: 'Hunting Practice',
                duration: 60,
                healthCost: 12,
                rewards: {
                    protein: [4, 6],
                    rope: [1, 2]
                }
            },
            exploration: {
                name: 'Territory Exploration',
                duration: 90,
                healthCost: 15,
                rewards: {
                    tools: [1, 3],
                    rare: [0, 1]
                }
            }
        };
        
        this.weatherTypes = {
            sunny: {
                icon: '☀️',
                name: 'Sunny',
                description: 'Perfect conditions for outdoor activities',
                multiplier: 1.2,
                requirements: []
            },
            cloudy: {
                icon: '☁️',
                name: 'Cloudy',
                description: 'Overcast skies, normal conditions',
                multiplier: 1.0,
                requirements: []
            },
            rain: {
                icon: '🌧️',
                name: 'Rainy',
                description: 'Heavy rain, need shelter preparation',
                multiplier: 0.8,
                requirements: ['Need shelter or take extra health damage']
            },
            storm: {
                icon: '⛈️',
                name: 'Storm',
                description: 'Dangerous storm conditions',
                multiplier: 0.6,
                requirements: ['Requires shelter and extra food']
            },
            snow: {
                icon: '❄️',
                name: 'Snow',
                description: 'Cold weather, high energy needs',
                multiplier: 0.7,
                requirements: ['Need extra food and medicine']
            }
        };
        
        this.seasonalChallenges = {
            'Spring': {
                id: 'spring-prep',
                title: 'Spring Preparation',
                description: 'Gather basic resources to establish your survival base',
                requirements: { food: 10, wood: 8, tools: 3 },
                reward: { health: 20, rare: 5 }
            },
            'Summer': {
                id: 'summer-growth',
                title: 'Summer Expansion',
                description: 'Build advanced shelter and stockpile resources',
                requirements: { shelter: 2, protein: 15, medicine: 8 },
                reward: { health: 30, rare: 8 }
            },
            'Fall': {
                id: 'fall-harvest',
                title: 'Fall Harvest',
                description: 'Prepare for winter with massive food stores',
                requirements: { food: 25, preparedFood: 5, rope: 10 },
                reward: { health: 40, rare: 12 }
            },
            'Winter': {
                id: 'winter-survival',
                title: 'Winter Survival',
                description: 'Survive the harsh winter conditions',
                requirements: { shelter: 5, preparedFood: 8, medicine: 15 },
                reward: { health: 50, rare: 20 }
            }
        };
        
        this.init();
    }
    
    init() {
        this.loadGameData();
        this.updateUI();
        this.attachEventListeners();
        this.generateWeatherForecast();
        this.updateSeasonalChallenge();
        this.addLogEntry('Started survival journey in the wilderness...');
    }
    
    loadGameData() {
        const saved = localStorage.getItem('survivalFitnessGame');
        if (saved) {
            const savedData = JSON.parse(saved);
            this.gameData = { ...this.gameData, ...savedData };
        }
    }
    
    saveGameData() {
        localStorage.setItem('survivalFitnessGame', JSON.stringify(this.gameData));
    }
    
    attachEventListeners() {
        // Activity buttons
        document.querySelectorAll('.activity-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const activity = e.target.dataset.workout;
                this.performActivity(activity);
            });
        });
        
        // Crafting buttons
        document.getElementById('craft-shelter').addEventListener('click', () => this.craftItem('shelter'));
        document.getElementById('prepare-food').addEventListener('click', () => this.craftItem('food'));
        document.getElementById('craft-tools').addEventListener('click', () => this.craftItem('tools'));
        document.getElementById('heal-self').addEventListener('click', () => this.craftItem('heal'));
        
        // Time controls
        document.getElementById('rest-day').addEventListener('click', () => this.advanceDay());
        document.getElementById('emergency-prep').addEventListener('click', () => this.emergencyPrep());
    }
    
    performActivity(activityType) {
        if (this.gameData.health.current <= 0) {
            alert('You are too weak to perform activities! Rest or use medicine to recover.');
            return;
        }
        
        const activity = this.workoutActivities[activityType];
        const healthCost = this.calculateHealthCost(activity);
        
        if (this.gameData.health.current < healthCost) {
            alert(`Not enough health! This activity requires ${healthCost} health.`);
            return;
        }
        
        // Apply weather effects
        const weatherMultiplier = this.weatherTypes[this.gameData.weather.current].multiplier;
        
        // Check weather requirements
        if (this.checkWeatherRequirements()) {
            // Consume health
            this.gameData.health.current -= healthCost;
            
            // Generate resources
            const rewards = this.generateRewards(activity.rewards, weatherMultiplier);
            Object.keys(rewards).forEach(resource => {
                this.gameData.resources[resource] += rewards[resource];
            });
            
            this.updateChallengeProgress();
            this.updateUI();
            this.saveGameData();
            
            this.showActivityFeedback(activity, rewards);
            this.addLogEntry(`Completed ${activity.name}, gained resources: ${this.formatRewards(rewards)}`);
        } else {
            // Weather penalty
            this.gameData.health.current -= healthCost * 2;
            this.addLogEntry(`Weather conditions made training dangerous! Lost extra health.`);
            this.updateUI();
            this.saveGameData();
        }
    }
    
    calculateHealthCost(activity) {
        const baseCost = activity.healthCost;
        const seasonMultiplier = this.getSeasonMultiplier();
        return Math.floor(baseCost * seasonMultiplier);
    }
    
    getSeasonMultiplier() {
        const multipliers = {
            'Spring': 1.0,
            'Summer': 0.9,
            'Fall': 1.1,
            'Winter': 1.3
        };
        return multipliers[this.gameData.season] || 1.0;
    }
    
    checkWeatherRequirements() {
        const weather = this.weatherTypes[this.gameData.weather.current];
        
        if (weather.requirements.length === 0) return true;
        
        // Check specific weather requirements
        if (this.gameData.weather.current === 'rain' || this.gameData.weather.current === 'storm') {
            return this.gameData.craftedItems.shelter > 0;
        }
        
        if (this.gameData.weather.current === 'snow') {
            return this.gameData.resources.food >= 2 && this.gameData.resources.medicine >= 1;
        }
        
        return true;
    }
    
    generateRewards(rewards, multiplier) {
        const generated = {};
        Object.keys(rewards).forEach(resource => {
            const [min, max] = rewards[resource];
            const base = Math.floor(Math.random() * (max - min + 1)) + min;
            generated[resource] = Math.floor(base * multiplier);
        });
        return generated;
    }
    
    formatRewards(rewards) {
        return Object.entries(rewards)
            .map(([resource, amount]) => `${resource} +${amount}`)
            .join(', ');
    }
    
    showActivityFeedback(activity, rewards) {
        const buttons = document.querySelectorAll('.activity-btn');
        buttons.forEach(btn => {
            if (btn.dataset.workout) {
                const originalText = btn.textContent;
                btn.textContent = `+${this.formatRewards(rewards)}`;
                btn.disabled = true;
                
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.disabled = false;
                }, 2000);
            }
        });
    }
    
    craftItem(itemType) {
        let success = false;
        let message = '';
        
        switch (itemType) {
            case 'shelter':
                if (this.gameData.resources.wood >= 5 && this.gameData.resources.stone >= 3) {
                    this.gameData.resources.wood -= 5;
                    this.gameData.resources.stone -= 3;
                    this.gameData.craftedItems.shelter++;
                    message = 'Crafted shelter! Now protected from weather.';
                    success = true;
                } else {
                    message = 'Need 5 Wood and 3 Stone to craft shelter.';
                }
                break;
                
            case 'food':
                if (this.gameData.resources.food >= 3 && this.gameData.resources.protein >= 2) {
                    this.gameData.resources.food -= 3;
                    this.gameData.resources.protein -= 2;
                    this.gameData.craftedItems.preparedFood++;
                    this.gameData.health.current = Math.min(
                        this.gameData.health.max,
                        this.gameData.health.current + 15
                    );
                    message = 'Prepared nutritious meal! Restored 15 health.';
                    success = true;
                } else {
                    message = 'Need 3 Food and 2 Protein to prepare meal.';
                }
                break;
                
            case 'tools':
                if (this.gameData.resources.wood >= 2 && this.gameData.resources.stone >= 1 && this.gameData.resources.rope >= 1) {
                    this.gameData.resources.wood -= 2;
                    this.gameData.resources.stone -= 1;
                    this.gameData.resources.rope -= 1;
                    this.gameData.craftedItems.craftedTools++;
                    this.gameData.resources.tools += 2;
                    message = 'Crafted advanced tools! Gained 2 tools.';
                    success = true;
                } else {
                    message = 'Need 2 Wood, 1 Stone, and 1 Rope to craft tools.';
                }
                break;
                
            case 'heal':
                if (this.gameData.resources.medicine >= 2) {
                    this.gameData.resources.medicine -= 2;
                    this.gameData.health.current = Math.min(
                        this.gameData.health.max,
                        this.gameData.health.current + 25
                    );
                    message = 'Used medicine! Restored 25 health.';
                    success = true;
                } else {
                    message = 'Need 2 Medicine to heal.';
                }
                break;
        }
        
        if (success) {
            this.updateChallengeProgress();
            this.addLogEntry(message);
        } else {
            alert(message);
        }
        
        this.updateUI();
        this.saveGameData();
    }
    
    emergencyPrep() {
        if (this.gameData.resources.rare >= 1) {
            this.gameData.resources.rare -= 1;
            this.gameData.health.current = Math.min(this.gameData.health.max, this.gameData.health.current + 50);
            this.gameData.resources.food += 5;
            this.gameData.resources.medicine += 3;
            
            this.addLogEntry('Used emergency supplies! Restored health and gained resources.');
            this.updateUI();
            this.saveGameData();
        } else {
            alert('Need 1 Rare Item for emergency preparation!');
        }
    }
    
    advanceDay() {
        this.gameData.day++;
        
        // Change season every 30 days
        const seasons = ['Spring', 'Summer', 'Fall', 'Winter'];
        const seasonIndex = Math.floor((this.gameData.day - 1) / 30) % 4;
        this.gameData.season = seasons[seasonIndex];
        
        // Update weather
        this.updateWeather();
        
        // Natural health regeneration (if well-fed)
        if (this.gameData.resources.food >= 1) {
            this.gameData.resources.food -= 1;
            this.gameData.health.current = Math.min(
                this.gameData.health.max,
                this.gameData.health.current + 10
            );
        } else {
            // Hunger penalty
            this.gameData.health.current -= 5;
        }
        
        // Weather effects
        this.applyWeatherEffects();
        
        // Update seasonal challenge
        this.updateSeasonalChallenge();
        
        this.addLogEntry(`Day ${this.gameData.day} - ${this.gameData.season} season continues...`);
        
        this.updateUI();
        this.saveGameData();
    }
    
    updateWeather() {
        const weatherOptions = Object.keys(this.weatherTypes);
        const seasonWeatherChances = {
            'Spring': { sunny: 0.4, cloudy: 0.4, rain: 0.2 },
            'Summer': { sunny: 0.6, cloudy: 0.3, rain: 0.1 },
            'Fall': { cloudy: 0.4, rain: 0.3, storm: 0.2, sunny: 0.1 },
            'Winter': { snow: 0.5, cloudy: 0.3, storm: 0.2 }
        };
        
        const chances = seasonWeatherChances[this.gameData.season];
        const rand = Math.random();
        let cumulative = 0;
        
        for (const [weather, chance] of Object.entries(chances)) {
            cumulative += chance;
            if (rand <= cumulative) {
                this.gameData.weather.current = weather;
                break;
            }
        }
        
        this.generateWeatherForecast();
    }
    
    generateWeatherForecast() {
        const weatherOptions = Object.keys(this.weatherTypes);
        this.gameData.weather.forecast = [];
        
        for (let i = 0; i < 3; i++) {
            const randomWeather = weatherOptions[Math.floor(Math.random() * weatherOptions.length)];
            this.gameData.weather.forecast.push(randomWeather);
        }
        
        this.updateWeatherDisplay();
    }
    
    updateWeatherDisplay() {
        const weather = this.weatherTypes[this.gameData.weather.current];
        
        document.getElementById('weather-icon').textContent = weather.icon;
        document.getElementById('weather-name').textContent = weather.name;
        document.getElementById('weather-description').textContent = weather.description;
        
        const requirementsDiv = document.getElementById('weather-requirements');
        requirementsDiv.innerHTML = '';
        weather.requirements.forEach(req => {
            const reqElement = document.createElement('div');
            reqElement.className = 'requirement-item';
            reqElement.textContent = req;
            requirementsDiv.appendChild(reqElement);
        });
        
        // Update forecast
        const forecastDiv = document.getElementById('forecast-items');
        forecastDiv.innerHTML = '';
        this.gameData.weather.forecast.forEach((weatherType, index) => {
            const forecastItem = document.createElement('div');
            forecastItem.className = 'forecast-item';
            forecastItem.innerHTML = `
                <div>${this.weatherTypes[weatherType].icon}</div>
                <div>Day +${index + 1}</div>
            `;
            forecastDiv.appendChild(forecastItem);
        });
        
        // Apply weather visual effects
        document.body.className = `weather-${this.gameData.weather.current}`;
    }
    
    applyWeatherEffects() {
        const weather = this.weatherTypes[this.gameData.weather.current];
        
        if (weather.requirements.length > 0 && !this.checkWeatherRequirements()) {
            this.gameData.health.current -= 10;
            this.addLogEntry(`Weather caused damage! Lost 10 health due to inadequate preparation.`);
        }
    }
    
    updateSeasonalChallenge() {
        const challenge = this.seasonalChallenges[this.gameData.season];
        if (!challenge) return;
        
        if (this.gameData.challenges.current !== challenge.id) {
            this.gameData.challenges.current = challenge.id;
            this.gameData.challenges.progress = 0;
        }
        
        this.updateChallengeProgress();
        this.updateChallengeDisplay();
    }
    
    updateChallengeProgress() {
        const challenge = this.seasonalChallenges[this.gameData.season];
        if (!challenge) return;
        
        let totalProgress = 0;
        let requiredProgress = 0;
        
        Object.entries(challenge.requirements).forEach(([resource, required]) => {
            let current = 0;
            if (this.gameData.resources[resource] !== undefined) {
                current = this.gameData.resources[resource];
            } else if (this.gameData.craftedItems[resource] !== undefined) {
                current = this.gameData.craftedItems[resource];
            }
            
            totalProgress += Math.min(current, required);
            requiredProgress += required;
        });
        
        this.gameData.challenges.progress = (totalProgress / requiredProgress) * 100;
        
        // Check if challenge is completed
        if (this.gameData.challenges.progress >= 100 && 
            !this.gameData.challenges.completed.includes(challenge.id)) {
            this.completeChallenge(challenge);
        }
    }
    
    completeChallenge(challenge) {
        this.gameData.challenges.completed.push(challenge.id);
        
        // Apply rewards
        Object.entries(challenge.reward).forEach(([resource, amount]) => {
            if (resource === 'health') {
                this.gameData.health.current = Math.min(
                    this.gameData.health.max + amount,
                    this.gameData.health.current + amount
                );
                this.gameData.health.max += amount;
            } else {
                this.gameData.resources[resource] += amount;
            }
        });
        
        this.addLogEntry(`🎉 Completed ${challenge.title}! Received rewards: ${this.formatRewards(challenge.reward)}`);
        alert(`Challenge Completed: ${challenge.title}!\nRewards: ${this.formatRewards(challenge.reward)}`);
    }
    
    updateChallengeDisplay() {
        const challenge = this.seasonalChallenges[this.gameData.season];
        if (!challenge) return;
        
        document.getElementById('challenge-title').textContent = challenge.title;
        document.getElementById('challenge-description').textContent = challenge.description;
        document.getElementById('challenge-progress').style.width = `${this.gameData.challenges.progress}%`;
        document.getElementById('challenge-status').textContent = 
            this.gameData.challenges.progress >= 100 ? 'Completed!' : 'In Progress';
        document.getElementById('challenge-reward').textContent = this.formatRewards(challenge.reward);
        
        const requirementsDiv = document.getElementById('challenge-requirements');
        requirementsDiv.innerHTML = '';
        Object.entries(challenge.requirements).forEach(([resource, required]) => {
            let current = 0;
            if (this.gameData.resources[resource] !== undefined) {
                current = this.gameData.resources[resource];
            } else if (this.gameData.craftedItems[resource] !== undefined) {
                current = this.gameData.craftedItems[resource];
            }
            
            const reqElement = document.createElement('div');
            reqElement.className = 'requirement-item';
            reqElement.textContent = `${resource}: ${current}/${required}`;
            reqElement.style.backgroundColor = current >= required ? 'rgba(34, 197, 94, 0.8)' : 'rgba(220, 38, 38, 0.8)';
            requirementsDiv.appendChild(reqElement);
        });
    }
    
    addLogEntry(message) {
        const logContainer = document.getElementById('survival-log');
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';
        logEntry.innerHTML = `
            <span class="log-time">Day ${this.gameData.day}</span>
            <span class="log-message">${message}</span>
        `;
        
        logContainer.insertBefore(logEntry, logContainer.firstChild);
        
        // Keep only last 10 entries
        while (logContainer.children.length > 10) {
            logContainer.removeChild(logContainer.lastChild);
        }
    }
    
    updateUI() {
        // Update stats
        document.getElementById('current-day').textContent = this.gameData.day;
        document.getElementById('current-season').textContent = this.gameData.season;
        
        // Update health
        const healthPercent = (this.gameData.health.current / this.gameData.health.max) * 100;
        document.getElementById('health-fill').style.width = `${healthPercent}%`;
        document.getElementById('health-value').textContent = 
            `${this.gameData.health.current}/${this.gameData.health.max}`;
        
        // Update health bar color based on health level
        const healthFill = document.getElementById('health-fill');
        if (healthPercent > 60) {
            healthFill.style.background = 'linear-gradient(90deg, #22c55e 0%, #16a34a 100%)';
        } else if (healthPercent > 30) {
            healthFill.style.background = 'linear-gradient(90deg, #eab308 0%, #ca8a04 100%)';
        } else {
            healthFill.style.background = 'linear-gradient(90deg, #dc2626 0%, #b91c1c 100%)';
        }
        
        // Update resources
        Object.keys(this.gameData.resources).forEach(resource => {
            const element = document.getElementById(`${resource}-count`);
            if (element) {
                element.textContent = this.gameData.resources[resource];
            }
        });
        
        // Update weather display
        this.updateWeatherDisplay();
        
        // Update challenge display
        this.updateChallengeDisplay();
        
        // Update crafting button states
        this.updateCraftingButtons();
    }
    
    updateCraftingButtons() {
        const buttons = [
            { id: 'craft-shelter', requirements: { wood: 5, stone: 3 } },
            { id: 'prepare-food', requirements: { food: 3, protein: 2 } },
            { id: 'craft-tools', requirements: { wood: 2, stone: 1, rope: 1 } },
            { id: 'heal-self', requirements: { medicine: 2 } }
        ];
        
        buttons.forEach(({ id, requirements }) => {
            const button = document.getElementById(id);
            const canCraft = Object.entries(requirements).every(([resource, required]) => 
                this.gameData.resources[resource] >= required
            );
            
            button.disabled = !canCraft;
        });
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SurvivalFitnessGame();
});