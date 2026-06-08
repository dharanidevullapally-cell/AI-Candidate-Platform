document.getElementById("uploadForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const file = document.getElementById("resume").files[0];
    const github = document.getElementById("github").value.trim();
    const resultDiv = document.getElementById("result");

    // Validation
    if (!file) {
        resultDiv.innerHTML =
            "<h2>Error</h2><p style='color:red;'>Please select a PDF file.</p>";
        return;
    }

    if (!github) {
        resultDiv.innerHTML =
            "<h2>Error</h2><p style='color:red;'>Please enter a GitHub username.</p>";
        return;
    }

    // Loading State
    resultDiv.innerHTML =
        "<div class='loading'>⏳ Analyzing Resume & GitHub Profile...</div>";

    try {
        const formData = new FormData();

        formData.append("data", file);
        formData.append("github", github);

        const response = await fetch(
            "http://localhost:5678/webhook-test/candidate-evaluator",
            {
                method: "POST",
                body: formData
            }
        );

        if (!response.ok) {
            throw new Error("Server Error: " + response.status);
        }

        const result = await response.json();

        let aiText = "No AI response received.";

        if (
            result.content &&
            result.content.parts &&
            result.content.parts.length > 0
        ) {
            aiText = result.content.parts[0].text;
        } else if (result.text) {
            aiText = result.text;
        } else {
            aiText = JSON.stringify(result, null, 2);
        }

        // Extract Scores
        const overallMatch = aiText.match(/Overall Portfolio Score:\s*(\d+)/i);
        const atsMatch = aiText.match(/ATS Resume Score:\s*(\d+)/i);
        const githubMatch = aiText.match(/GitHub Profile Score:\s*(\d+)/i);
        const interviewMatch = aiText.match(/Interview Readiness Score:\s*(\d+)/i);

        const overall = overallMatch ? overallMatch[1] : "--";
        const ats = atsMatch ? atsMatch[1] : "--";
        const githubScore = githubMatch ? githubMatch[1] : "--";
        const interview = interviewMatch ? interviewMatch[1] : "--";

        resultDiv.innerHTML = `
            <h2>AI Analysis</h2>

            <div class="score-container">

                <div class="score-card">
                    <h3>Overall</h3>
                    <p>${overall}/100</p>
                </div>

                <div class="score-card">
                    <h3>ATS</h3>
                    <p>${ats}/100</p>
                </div>

                <div class="score-card">
                    <h3>GitHub</h3>
                    <p>${githubScore}/100</p>
                </div>

                <div class="score-card">
                    <h3>Interview</h3>
                    <p>${interview}/100</p>
                </div>

            </div>

            <div class="report">
                ${aiText.replace(/\n/g, "<br>")}
            </div>
        `;

    } catch (error) {
        console.error(error);

        resultDiv.innerHTML = `
            <h2>Error</h2>
            <p style="color:red;">${error.message}</p>
        `;
    }
});Z