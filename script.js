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
	const timelineList = aboutPage.querySelector("#timeline-list");
	const timelineControls = aboutPage.querySelector(".timeline-controls");
	const timelineFilters = [...aboutPage.querySelectorAll("[data-timeline-filter]")];
	const timelineCount = aboutPage.querySelector("#timeline-count");
	const journeyMap = aboutPage.querySelector("#journey-map");
	const journeyMapRoute = aboutPage.querySelector("#journey-map-route");
	const journeyMapDetail = aboutPage.querySelector("#journey-map-detail");
	const journeyMapProgress = aboutPage.querySelector("#journey-map-progress");
	const journeyMapStops = [];
	const exploredDestinations = new Set();
	const categoryLabels = {
		education: "Education",
		leadership: "Leadership",
		volunteering: "Volunteering"
	};

	function selectJourneyDestination(index) {
		const sourceItem = timelineItems[index];
		if (!sourceItem || sourceItem.hidden) return;

		journeyMapRoute.querySelectorAll(".journey-map-node").forEach((button, buttonIndex) => {
			button.setAttribute("aria-pressed", String(buttonIndex === index));
		});

		journeyMapDetail.replaceChildren(sourceItem.querySelector(".timeline-entry").cloneNode(true));
		exploredDestinations.add(index);
		journeyMapProgress.textContent = `Explored ${exploredDestinations.size} of ${timelineItems.length} destinations.`;
	}

	function buildJourneyMap() {
		timelineItems.forEach((item, index) => {
			const category = item.dataset.category;
			const entry = item.querySelector(".timeline-entry");
			const title = entry.querySelector("h3").textContent.trim();
			const date = entry.querySelector(".timeline-date")?.textContent.trim();
			const stop = document.createElement("li");
			const button = document.createElement("button");
			const topline = document.createElement("span");
			const marker = document.createElement("span");
			const categoryLabel = document.createElement("span");
			const titleLabel = document.createElement("span");

			stop.className = "journey-map-stop";
			stop.dataset.category = category;
			button.type = "button";
			button.className = "journey-map-node";
			button.setAttribute("aria-pressed", "false");
			button.setAttribute("aria-label", `Destination ${index + 1}: ${title}, ${categoryLabels[category]}${date ? `, ${date}` : ""}. Show details.`);
			topline.className = "journey-map-node-topline";
			marker.className = "journey-map-marker";
			marker.setAttribute("aria-hidden", "true");
			marker.textContent = String(index + 1).padStart(2, "0");
			categoryLabel.className = "journey-map-category";
			categoryLabel.textContent = categoryLabels[category];
			titleLabel.className = "journey-map-node-title";
			titleLabel.textContent = title;

			topline.append(marker, categoryLabel);
			button.append(topline, titleLabel);
			if (date) {
				const dateLabel = document.createElement("span");
				dateLabel.className = "journey-map-date";
				dateLabel.textContent = date;
				button.append(dateLabel);
			}
			button.addEventListener("click", () => selectJourneyDestination(index));
			stop.append(button);
			journeyMapRoute.append(stop);
			journeyMapStops.push(stop);
		});

		journeyMap.hidden = false;
		timelineList.hidden = true;
		selectJourneyDestination(0);
	}

	function filterTimeline(category) {
		let visibleCount = 0;

		timelineItems.forEach((item, index) => {
			const isVisible = category === "all" || item.dataset.category === category;
			item.hidden = !isVisible;
			journeyMapStops[index].hidden = !isVisible;
			visibleCount += Number(isVisible);
		});

		timelineCount.textContent = `Showing ${visibleCount} ${category === "all" ? "journey entries" : `${category} entries`}.`;
		timelineFilters.forEach((button) => {
			const isActive = button.dataset.timelineFilter === category;
			button.classList.toggle("is-active", isActive);
			button.setAttribute("aria-pressed", String(isActive));
		});

		const selectedIndex = [...journeyMapRoute.querySelectorAll(".journey-map-node")]
			.findIndex((button) => button.getAttribute("aria-pressed") === "true");
		if (selectedIndex < 0 || journeyMapStops[selectedIndex].hidden) {
			const firstVisibleIndex = journeyMapStops.findIndex((stop) => !stop.hidden);
			if (firstVisibleIndex >= 0) selectJourneyDestination(firstVisibleIndex);
		}
	}

	buildJourneyMap();
	timelineFilters.forEach((button) => {
		button.addEventListener("click", () => filterTimeline(button.dataset.timelineFilter));
	});
	timelineControls.hidden = false;
	filterTimeline("all");

	const achievementGrid = aboutPage.querySelector(".achievement-grid");
	const achievementRecords = [...achievementGrid.querySelectorAll(".achievement-badge")];
	const achievementRoom = aboutPage.querySelector("#achievement-room");
	const achievementArtifacts = aboutPage.querySelector("#achievement-artifacts");
	const achievementRecordDetail = aboutPage.querySelector("#achievement-record");
	const achievementRoomCount = aboutPage.querySelector("#achievement-room-count");
	const viewedAchievementRecords = new Set();

	function selectAchievementRecord(index) {
		const sourceRecord = achievementRecords[index];
		if (!sourceRecord) return;

		achievementArtifacts.querySelectorAll(".achievement-artifact").forEach((button, buttonIndex) => {
			button.setAttribute("aria-pressed", String(buttonIndex === index));
		});

		achievementRecordDetail.classList.remove("is-revealing");
		achievementRecordDetail.replaceChildren(sourceRecord.cloneNode(true));
		void achievementRecordDetail.offsetWidth;
		achievementRecordDetail.classList.add("is-revealing");
		viewedAchievementRecords.add(index);
		achievementRoomCount.textContent = `Viewed ${viewedAchievementRecords.size} of ${achievementRecords.length} academic records.`;
	}

	function buildAchievementRoom() {
		achievementRecords.forEach((record, index) => {
			const mark = record.querySelector(".badge-mark").textContent.trim();
			const value = record.querySelector("h3").textContent.trim();
			const name = record.querySelector("p").textContent.trim();
			const button = document.createElement("button");
			const sigil = document.createElement("span");
			const kind = document.createElement("span");
			const valueLabel = document.createElement("span");
			const nameLabel = document.createElement("span");

			button.type = "button";
			button.className = "achievement-artifact";
			button.setAttribute("aria-pressed", "false");
			button.setAttribute("aria-label", `View academic record: ${value}, ${name}`);
			sigil.className = "achievement-artifact-sigil";
			sigil.setAttribute("aria-hidden", "true");
			sigil.textContent = mark;
			kind.className = "achievement-artifact-kind";
			kind.textContent = "ACADEMIC RECORD";
			valueLabel.className = "achievement-artifact-value";
			valueLabel.textContent = value;
			nameLabel.className = "achievement-artifact-name";
			nameLabel.textContent = name;

			button.append(sigil, kind, valueLabel, nameLabel);
			button.addEventListener("click", () => {
				button.classList.add("is-viewed");
				selectAchievementRecord(index);
			});
			achievementArtifacts.append(button);
		});

		achievementRoom.hidden = false;
		achievementGrid.hidden = true;
	}

	buildAchievementRoom();

	const skillCategoryControls = aboutPage.querySelector(".skill-categories");
	const skillCategoryButtons = [...aboutPage.querySelectorAll("[data-skill-filter]")];
	const skillGroups = [...aboutPage.querySelectorAll("[data-skill-category]")];
	const skillTitle = aboutPage.querySelector("#skill-detail-title");
	const skillDescription = aboutPage.querySelector("#skill-detail-description");
	const skillDetail = aboutPage.querySelector(".skill-detail");
	const skillExplorerCount = aboutPage.querySelector("#skill-explorer-count");
	const skillOptions = skillGroups.flatMap((group) => [...group.querySelectorAll(".skill-option")]);
	const exploredSkills = new Set();

	function selectSkill(button, countAsExplored = false) {
		skillOptions.forEach((option) => {
			const isSelected = option === button;
			option.classList.toggle("is-selected", isSelected);
			option.setAttribute("aria-pressed", String(isSelected));
		});

		skillTitle.textContent = button.dataset.skillName;
		skillDescription.textContent = button.dataset.skillDescription;
		skillDetail.classList.remove("is-updating");
		void skillDetail.offsetWidth;
		skillDetail.classList.add("is-updating");

		if (countAsExplored) {
			exploredSkills.add(button.dataset.skillName);
			button.classList.add("is-explored");
			skillExplorerCount.textContent = `${exploredSkills.size} of ${skillOptions.length} unique skills explored.`;
		}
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
			button.addEventListener("click", () => selectSkill(button, true));
		});
	});
	skillCategoryControls.hidden = false;
	skillExplorerCount.textContent = `0 of ${skillOptions.length} unique skills explored.`;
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
