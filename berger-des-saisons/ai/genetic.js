// copié de prof-buffa/9b - Voiture suit circuit version 2/js/Genetic.js (sélection par tournoi).
// Seule la taille du tournoi devient un réglage (ligne MODIF).
function tournamentSelection(population) {
    const TOURNAMENT_SIZE = CONFIG.learning.tournamentSize; // MODIF : taille du tournoi réglable (5 dans le cours).
    let best = null;

    for (let i = 0; i < TOURNAMENT_SIZE; i++) {
        let ind = Math.floor(random(population.length));
        let candidate = population[ind];

        if (best === null || candidate.fitness > best.fitness) {
            best = candidate;
        }
    }
    return best;
}
