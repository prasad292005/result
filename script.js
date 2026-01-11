document.addEventListener('DOMContentLoaded', () => {
    // Grade Point Mapping
    const gradePoints = {
        'O': 10,
        'A+': 9,
        'A': 8,
        'B+': 7,
        'B': 6,
        'C': 5,
        'I': 0,
        'F': 0
    };

    const gradesList = Object.keys(gradePoints);

    // Populate all dropdowns
    const selects = document.querySelectorAll('.grade-select');
    selects.forEach(select => {
        gradesList.forEach(grade => {
            const option = document.createElement('option');
            option.value = grade;
            option.textContent = grade;
            select.appendChild(option);
        });
    });

    // Handle Program Elective Credit Change
    const peCard = document.getElementById('peCard');
    const peCreditsSelect = document.getElementById('peCredits');

    peCreditsSelect.addEventListener('change', (e) => {
        peCard.dataset.credits = e.target.value;
    });

    // Calculate Logic
    const calculateBtn = document.getElementById('calculateBtn');
    const resultModal = document.getElementById('resultModal');
    const closeBtn = document.querySelector('.close-modal');
    const sgpaDisplay = document.getElementById('sgpaDisplay');
    const sgpaMessage = document.getElementById('sgpaMessage');

    calculateBtn.addEventListener('click', calculateSGPA);

    function calculateSGPA() {
        // Collect all subject cards
        const cards = document.querySelectorAll('.subject-card');
        let totalWeightedPoints = 0;
        let totalCredits = 0;
        let hasError = false;

        for (const card of cards) {
            const credits = parseInt(card.dataset.credits, 10);

            // Check if it's strictly the single-grade subject (CLAD) or a weighted subject
            // CLAD card has a specific structure (one select with name including 'final')
            const finalSelect = card.querySelector('select[name$="_final"]');

            let subjectGradePoint = 0;

            if (finalSelect) {
                // Direct Grade
                const val = finalSelect.value;
                if (!val) {
                    highlightError(finalSelect);
                    hasError = true;
                    continue;
                }
                subjectGradePoint = gradePoints[val];
            } else {
                // Weighted subject
                const s1Select = card.querySelector('select[name$="_s1"]');
                const s2Select = card.querySelector('select[name$="_s2"]');
                const leSelect = card.querySelector('select[name$="_le"]');

                if (!s1Select.value || !s2Select.value || !leSelect.value) {
                    if (!s1Select.value) highlightError(s1Select);
                    if (!s2Select.value) highlightError(s2Select);
                    if (!leSelect.value) highlightError(leSelect);
                    hasError = true;
                    continue;
                }

                const s1 = gradePoints[s1Select.value];
                const s2 = gradePoints[s2Select.value];
                const le = gradePoints[leSelect.value];

                // Formula from image: (s1 * 0.30) + (s2 * 0.45) + (le * 0.25)
                const weightedScore = (s1 * 0.30) + (s2 * 0.45) + (le * 0.25);

                // The image shows 7.8 -> 8. So we round the weighted score to nearest integer to get Grade Point?
                // Actually image says "7.8 -> 'A' grade with a grade point of 8". 
                // It implies rounding to the nearest integer grade point.
                subjectGradePoint = Math.round(weightedScore);
            }

            totalWeightedPoints += (subjectGradePoint * credits);
            totalCredits += credits;
        }

        if (hasError) {
            alert('Please select grades for all fields.');
            return;
        }

        const sgpa = totalWeightedPoints / totalCredits;
        showResult(sgpa);
    }

    function highlightError(element) {
        element.style.borderColor = '#ff7675';
        setTimeout(() => {
            element.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        }, 2000);
    }

    function showResult(value) {
        let formattedSGPA = value.toFixed(2);
        sgpaDisplay.textContent = formattedSGPA;

        // Dynamic message
        if (value >= 9) sgpaMessage.textContent = "Outstanding Performance! 🌟";
        else if (value >= 8) sgpaMessage.textContent = "Excellent Work! 🚀";
        else if (value >= 7) sgpaMessage.textContent = "Good Job! 👍";
        else if (value >= 6) sgpaMessage.textContent = "Keep Improving! 📈";
        else sgpaMessage.textContent = "Work Harder Next Time! 💪";

        resultModal.style.display = 'flex';
    }

    // Modal closing
    closeBtn.addEventListener('click', () => {
        resultModal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target == resultModal) {
            resultModal.style.display = 'none';
        }
    });

    // Reset error styling on change
    document.querySelectorAll('select').forEach(select => {
        select.addEventListener('change', () => {
            select.style.borderColor = 'rgba(255, 255, 255, 0.1)';
            // If it's a focus style issue, let css handle focus, just reset error override
            if (select.value) {
                // Add a visual 'selected' state if needed, but standard value check is enough
                select.style.borderColor = '#00b894';
            }
        });
    });
});
