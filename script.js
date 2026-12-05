(() => {
	if (!document.querySelector("[data-challenge]")) return;

	const aboutPage = document.querySelector(".about-page");
	if (!aboutPage) return;

	const readingProgress = aboutPage.previousElementSibling?.matches("#reading-progress")
		? aboutPage.previousElementSibling
		: document.querySelector("#reading-progress");
	const readingProgressFill = readingProgress?.querySelector("span");

	function updateReadingProgress() {
		const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
		const progress = scrollableHeight > 0
			? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
			: 0;

		readingProgressFill.style.transform = `scaleX(${progress})`;
		readingProgress.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
	}

	readingProgress.hidden = false;
	window.addEventListener("scroll", updateReadingProgress, { passive: true });
	window.addEventListener("resize", updateReadingProgress);
	updateReadingProgress();

	const timelineItems = [...aboutPage.querySelectorAll(".timeline-item")];
	const timelineControls = aboutPage.querySelector(".timeline-controls");
	const timelineFilters = [...aboutPage.querySelectorAll("[data-timeline-filter]")];
	const timelineCount = aboutPage.querySelector("#timeline-count");

	function filterTimeline(category) {
		let visibleCount = 0;

		timelineItems.forEach((item) => {
			const isVisible = category === "all" || item.dataset.category === category;
			item.hidden = !isVisible;
			visibleCount += Number(isVisible);
		});

		timelineCount.textContent = `Showing ${visibleCount} ${category === "all" ? "journey entries" : `${category} entries`}.`;
		timelineFilters.forEach((button) => {
			const isActive = button.dataset.timelineFilter === category;
			button.classList.toggle("is-active", isActive);
			button.setAttribute("aria-pressed", String(isActive));
		});
	}

	timelineFilters.forEach((button) => {
		button.addEventListener("click", () => filterTimeline(button.dataset.timelineFilter));
	});
	timelineControls.hidden = false;
	filterTimeline("all");

	const skillCategoryControls = aboutPage.querySelector(".skill-categories");
	const skillCategoryButtons = [...aboutPage.querySelectorAll("[data-skill-filter]")];
	const skillGroups = [...aboutPage.querySelectorAll("[data-skill-category]")];
	const skillTitle = aboutPage.querySelector("#skill-detail-title");
	const skillDescription = aboutPage.querySelector("#skill-detail-description");

	function selectSkill(button) {
		const group = button.closest("[data-skill-category]");
		group.querySelectorAll(".skill-option").forEach((option) => {
			const isSelected = option === button;
			option.classList.toggle("is-selected", isSelected);
			option.setAttribute("aria-pressed", String(isSelected));
		});

		skillTitle.textContent = button.dataset.skillName;
		skillDescription.textContent = button.dataset.skillDescription;
	}

	function showSkillCategory(category) {
		skillGroups.forEach((group) => {
			group.hidden = group.dataset.skillCategory !== category;
		});
		skillCategoryButtons.forEach((button) => {
			const isActive = button.dataset.skillFilter === category;
			button.classList.toggle("is-active", isActive);
			button.setAttribute("aria-pressed", String(isActive));
		});

		const firstSkill = aboutPage.querySelector(`[data-skill-category="${category}"] .skill-option`);
		if (firstSkill) selectSkill(firstSkill);
	}

	skillCategoryButtons.forEach((button) => {
		button.addEventListener("click", () => showSkillCategory(button.dataset.skillFilter));
	});
	skillGroups.forEach((group) => {
		group.querySelectorAll(".skill-option").forEach((button) => {
			button.addEventListener("click", () => selectSkill(button));
		});
	});
	skillCategoryControls.hidden = false;
	showSkillCategory("technical");

	const challenge = aboutPage.querySelector("[data-challenge]");
	const challengeFallback = aboutPage.querySelector(".challenge-fallback");
	const questions = [
		{
			prompt: "How many equal sides does a square have?",
			options: [
				"Three",
				"Four",
				"Five"
			],
			answer: 1,
			explanation: "A square has four equal sides."
		},
		{
			prompt: "What turn makes a square corner?",
			options: [
				"45 degrees",
				"90 degrees",
				"180 degrees"
			],
			answer: 1,
			explanation: "A 90-degree turn creates each square corner."
		},
		{
			prompt: "Which instruction set can draw a square with equal sides?",
			options: [
				"Repeat four times: move forward the same distance, then turn 90 degrees.",
				"Move forward four different distances without turning.",
				"Turn 90 degrees four times without moving forward."
			],
			answer: 0,
			explanation: "Repeating the same move and 90-degree turn four times traces four equal sides."
		}
	];

	const questionNumber = aboutPage.querySelector("#challenge-progress");
	const questionPrompt = aboutPage.querySelector("#challenge-question");
	const answerOptions = aboutPage.querySelector("#challenge-options");
	const feedback = aboutPage.querySelector("#challenge-feedback");
	const challengeStage = aboutPage.querySelector("#challenge-stage");
	const challengeResult = aboutPage.querySelector("#challenge-result");
	const resultScore = aboutPage.querySelector("#challenge-score");
	const resultMessage = aboutPage.querySelector("#challenge-result-message");
	const resultTitle = aboutPage.querySelector("#challenge-result-title");
	const nextButton = aboutPage.querySelector("#challenge-next");
	const restartButton = aboutPage.querySelector("#challenge-restart");
	let currentQuestion = 0;
	let correctAnswers = 0;

	function renderQuestion() {
		const question = questions[currentQuestion];
		questionNumber.textContent = `Question ${currentQuestion + 1} of ${questions.length}`;
		questionPrompt.textContent = question.prompt;
		answerOptions.replaceChildren();
		feedback.textContent = "";
		challengeStage.hidden = false;
		challengeResult.hidden = true;
		nextButton.hidden = true;

		question.options.forEach((option, index) => {
			const button = document.createElement("button");
			button.type = "button";
			button.className = "challenge-answer";
			button.textContent = option;
			button.addEventListener("click", () => checkAnswer(button, index));
			answerOptions.append(button);
		});
	}

	function checkAnswer(selectedButton, selectedAnswer) {
		const question = questions[currentQuestion];
		const isCorrect = selectedAnswer === question.answer;
		if (isCorrect) correctAnswers += 1;

		answerOptions.querySelectorAll("button").forEach((button, index) => {
			button.disabled = true;
			if (index === question.answer) button.classList.add("is-correct");
		});
		if (!isCorrect) selectedButton.classList.add("is-incorrect");

		feedback.textContent = `${isCorrect ? "Correct." : "Not quite."} ${question.explanation}`;
		nextButton.textContent = currentQuestion === questions.length - 1 ? "See result" : "Next question";
		nextButton.hidden = false;
		nextButton.focus();
	}

	function showResult() {
		resultScore.textContent = `${correctAnswers}/${questions.length} correct`;
		if (correctAnswers === questions.length) {
			resultMessage.textContent = "Excellent work. You have the square steps in the right order.";
		} else if (correctAnswers >= 2) {
			resultMessage.textContent = "Nice work. Review the step you missed, then give it another try.";
		} else if (correctAnswers === 1) {
			resultMessage.textContent = "Good start. Keep practicing the sides, turns, and repeat pattern.";
		} else {
			resultMessage.textContent = "Every algorithm takes practice. Review the square steps and try again.";
		}
		challengeStage.hidden = true;
		challengeResult.hidden = false;
		nextButton.hidden = true;
		resultTitle.focus();
	}

	nextButton.addEventListener("click", () => {
		currentQuestion += 1;
		if (currentQuestion < questions.length) {
			renderQuestion();
			questionPrompt.focus();
		} else {
			showResult();
		}
	});

	restartButton.addEventListener("click", () => {
		currentQuestion = 0;
		correctAnswers = 0;
		renderQuestion();
		questionPrompt.focus();
	});

	challengeFallback.hidden = true;
	challenge.hidden = false;
	renderQuestion();
})();
