(function() {
	// src/assets/logo.svg?raw
	var logo_default = "<svg viewBox=\"0 0 1450 277\" fill=\"currentColor\" aria-hidden=\"true\"><path fill-rule=\"evenodd\" d=\"M782.641 56.4268C787.328 56.0182 792.325 56.1915 797.012 56.6602C815.857 58.5109 833.162 67.852 845.044 82.5853C874.697 119.27 868.131 187.186 824.737 210.383C794.436 226.579 759.854 222.333 738.056 195.099L738.114 230.622L738.075 276.534H700.646L700.724 59.7397L737.01 59.7581L737.049 80.7259C750.238 64.1769 762.101 58.8411 782.641 56.4268ZM781.392 88.4023C838.953 91.2659 840.551 182.998 783.106 187.135C725.089 186.377 719.84 93.6162 781.392 88.4023Z\"/><path fill-rule=\"evenodd\" d=\"M1061.96 56.4444C1064.4 56.2991 1066.85 56.2139 1069.31 56.1888C1108.07 55.9835 1137.3 80.6757 1144.82 118.442C1146.9 128.884 1146.93 136.928 1146.9 147.446L1025.21 147.418C1025.71 150.063 1026.31 152.688 1027 155.287C1028.2 159.713 1029.82 164.716 1032.46 168.442C1053.92 198.759 1090.74 196.973 1108.93 165.478L1117.59 168.487L1142.52 176.622C1104.61 246.901 996.647 228.24 988.764 148.316C983.951 99.4345 1012.08 61.3523 1061.96 56.4444ZM1060.42 86.2795C1088.52 84.3902 1101.92 94.4848 1108.97 121.773H1076.27L1026.04 121.775C1031.74 101.783 1039.07 91.4072 1060.42 86.2795Z\"/><path d=\"M1376.02 56.4465C1409.98 53.644 1434.98 65.625 1446.95 98.048L1413.09 108.508C1408.83 95.9601 1400.73 86.1366 1387 85.2438C1349.14 82.7811 1344.23 114.531 1384.96 120.134C1413.17 125.872 1450.47 132.759 1449.9 169.15C1449.28 208.368 1415.09 218.99 1381.93 219.701C1347.52 218.444 1324.08 206.991 1313.71 173.035L1348.95 163.336C1354.15 181.934 1362.94 188.763 1382.45 191.098C1394.67 192.561 1414.88 186.2 1413.12 171.243C1411.23 155.15 1370.1 150.124 1356.35 146.428C1321.94 137.175 1307.78 107.117 1329.33 77.3678C1339.27 63.662 1358.65 58.238 1376.02 56.4465Z\"/><path d=\"M1224.49 56.4517C1256.76 52.5161 1283.93 66.9898 1294.61 98.0037C1283.79 101.671 1271.88 105.113 1260.89 108.511C1255.16 90.3088 1244.21 83.6831 1224.9 84.9207C1216.04 85.4882 1204.35 90.7969 1204.95 101.325C1205.83 116.903 1225.21 118.131 1236.84 120.912C1264.4 126.64 1296.81 133.277 1297.68 168.118C1298 180.967 1294.74 190.765 1285.98 200.372C1271.34 216.244 1250.44 219.154 1229.95 219.695C1195.69 218.458 1171.87 207.107 1161.45 173.167L1196.64 163.513C1199.39 172.003 1201.25 177.161 1208.48 183.135C1220.33 192.929 1246.36 195.955 1256.73 182.505C1259.27 179.215 1261.07 174.12 1259.94 170.049C1255.06 153.908 1223.77 151.16 1206.57 147.043C1171.52 138.658 1155.29 108.744 1177.05 77.5298C1186.77 63.5704 1206.74 58.2268 1224.49 56.4517Z\"/><path d=\"M432.712 56.4562C468.975 52.7675 501.212 72.4744 513.355 106.884C502.086 110.967 489.821 114.847 478.397 118.689C468.993 96.4123 450.916 81.2491 425.265 90.4227C373.202 109.045 392.903 204.534 453.497 185.42C465.177 181.735 471.038 173.08 476.061 162.792C476.755 160.973 477.522 159.372 478.341 157.616C482.133 156.271 508.153 166.204 514.056 168.267C503.439 197.524 482.797 213.761 452.371 218.424C340.054 235.639 318.76 67.2838 432.712 56.4562Z\"/><path d=\"M642.892 59.709L683.507 59.7206C652.77 131.211 623.204 204.565 593.233 276.515C581.796 277.28 565.846 276.806 554.08 276.767C585.088 205.759 614.034 131.616 642.892 59.709Z\"/><path d=\"M964.457 57.2968C969.619 56.6993 975.516 56.9152 980.765 56.9346L980.813 93.0404C955.47 89.2743 930.98 99.945 926.97 126.181C922.835 153.271 924.84 188.88 924.966 216.545C917.945 216.516 892.118 218.028 887.75 215.083L887.402 211.256L887.382 59.6839L923.136 59.7459C923.203 68.935 923.513 78.3953 923.717 87.6057C933.991 68.6416 943.511 61.2382 964.457 57.2968Z\"/><path d=\"M516.844 59.7832L557.731 59.6582C569.361 89.695 582.715 121.005 594.936 150.953L582.037 181.056L575.229 196.574C569.051 184.197 561.139 164.252 555.6 151.312L516.844 59.7832Z\"/><path d=\"M266.895 100.714L243.168 94.3652C249.04 91.3762 253.775 86.3768 256.473 79.8698C260.97 68.9982 258.616 57.095 250.283 48.7892L214.098 12.6034C202.988 1.49376 184.895 1.49376 173.759 12.6034L156.38 29.9821C156.724 23.3957 154.767 16.8092 150.482 11.2015C143.313 1.86409 131.833 -2.02429 120.459 1.01763L71.0212 14.2699C55.838 18.3434 46.7916 34.0027 50.8651 49.2124L57.2399 72.9659C51.7115 69.3685 45.0193 67.7549 38.0361 68.6807C26.3709 70.2149 17.2452 78.2298 14.2032 89.5775L0.977447 138.963C-3.09609 154.146 5.95034 169.832 21.1335 173.905L44.8606 180.253C38.9883 183.242 34.2535 188.242 31.5555 194.749C27.0587 205.62 29.4129 217.524 37.7451 225.829L73.9309 262.015C79.4857 267.57 86.7863 270.347 94.0869 270.347C101.388 270.347 108.688 267.57 114.243 262.015L131.622 244.637C131.278 251.223 133.235 257.809 137.52 263.417C143.075 270.638 151.222 274.633 159.898 274.633C162.411 274.633 164.977 274.289 167.516 273.627L216.954 260.375C232.138 256.302 241.184 240.642 237.111 225.433L230.736 201.679C235.232 204.589 240.47 206.229 246.025 206.229C247.321 206.229 248.617 206.15 249.94 205.964C261.605 204.43 270.73 196.415 273.772 185.068L287.025 135.63C291.098 120.446 282.052 104.761 266.869 100.687L266.895 100.714ZM185.398 129.255L200.343 155.124C200.343 155.124 200.184 155.098 200.105 155.072C188.466 153.537 177.568 158.907 171.669 169.091L156.724 194.96C156.724 194.96 156.671 194.802 156.645 194.722C152.148 183.851 142.044 177.106 130.299 177.106H100.435C100.435 177.106 100.541 176.973 100.594 176.921C107.762 167.583 108.556 155.468 102.657 145.284L87.7121 119.415C87.7121 119.415 87.8708 119.441 87.9502 119.468C89.2728 119.653 90.5689 119.732 91.865 119.732C101.996 119.732 111.148 114.495 116.359 105.448L131.304 79.5788C131.304 79.5788 131.357 79.7375 131.384 79.8168C135.88 90.6884 145.985 97.4336 157.729 97.4336H187.593C187.593 97.4336 187.487 97.5658 187.435 97.6187C180.266 106.956 179.473 119.071 185.371 129.255H185.398ZM74.0102 25.2737L123.448 12.0215C131.595 9.85246 138.076 13.7408 141.462 18.1318C144.821 22.5228 146.911 29.7969 142.705 37.0976L106.519 99.7613C102.313 107.062 94.9334 108.887 89.4579 108.173C83.9825 107.459 77.3431 103.782 75.1741 95.6349L61.9219 46.1969C59.4883 37.0711 64.9109 27.6808 74.0102 25.2473V25.2737ZM106.202 253.947C99.536 260.613 88.6644 260.613 81.9986 253.947L45.8129 217.762C39.8612 211.81 39.9935 204.219 42.1096 199.113C44.2258 194.008 49.4896 188.559 57.9277 188.559H130.299C138.737 188.559 144.001 194.008 146.117 199.113C148.233 204.219 148.366 211.81 142.414 217.762L106.228 253.947H106.202ZM276.047 132.667L262.795 182.105C260.6 190.252 253.987 193.929 248.511 194.643C243.036 195.357 235.682 193.532 231.45 186.231L195.264 123.568C191.058 116.267 193.148 108.966 196.507 104.602C199.205 101.084 203.94 97.8568 209.892 97.8568C211.347 97.8568 212.907 98.042 214.494 98.4917L263.932 111.744C273.058 114.177 278.481 123.594 276.021 132.694L276.047 132.667Z\"/></svg>";
	// src/sections.ts
	/** Scroll reveals for the sections below the hero, and the earnings calculator. */
	/** Fades each [data-reveal] element in the first time it scrolls into view. */
	function startReveals() {
		const targets = document.querySelectorAll("[data-reveal]");
		document.documentElement.setAttribute("data-reveal-ready", "");
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.setAttribute("data-revealed", "");
				observer.unobserve(entry.target);
			}
		}, {
			threshold: .15,
			rootMargin: "0px 0px -40px 0px"
		});
		targets.forEach((target) => observer.observe(target));
		return () => observer.disconnect();
	}
	// src/sol-stories.ts
	/**
	* The Solutions panels play out what each solution does, on a loop, once they scroll into view.
	*
	*  recover  Cypress's machine prints a receipt for each deduction it recovers. The roll feeds up,
	*           pushing the printed receipt up and out as the next one comes out of the slot; once it's
	*           out, its orange line is drawn and the sign beside the machine writes out the amount.
	*  match    The promo agreement slides in beside the deduction, the promo number they share is
	*           underlined in both, and they're tagged Matched.
	*  cash     Cypress asks before moving the cash; the answer drops in tied to the question,
	*           Approved, and then the cash is sent.
	*
	* The markup is the finished state, so without JS, or with reduced motion, each panel shows how its
	* story ends. Amounts are illustrative. Earlier versions are in archive/sol-stories-*.ts.
	*/
	var Stage$1 = class {
		root;
		running = false;
		waiting = [];
		constructor(root) {
			this.root = root;
		}
		setRunning(on) {
			this.running = on;
			if (!on) return;
			const resume = this.waiting;
			this.waiting = [];
			resume.forEach((go) => go());
		}
		part(name) {
			const found = this.root.querySelector(`[data-part="${name}"]`);
			if (!found) throw new Error(`Missing data-part="${name}"`);
			return found;
		}
		/** Runs fn(t) for t from 0 to 1 over ms, counting only time the panel is on screen. */
		frames(ms, fn) {
			return new Promise((resolve) => {
				let elapsed = 0;
				let last = null;
				const step = (now) => {
					if (!this.running) {
						last = null;
						this.waiting.push(() => requestAnimationFrame(step));
						return;
					}
					if (last !== null) elapsed += Math.min(now - last, 64);
					last = now;
					const t = Math.min(1, elapsed / ms);
					fn(t);
					if (t < 1) requestAnimationFrame(step);
					else resolve();
				};
				requestAnimationFrame(step);
			});
		}
		wait(ms) {
			return this.frames(ms, () => {});
		}
	};
	var on = (el, yes = true) => el.classList.toggle("is-on", yes);
	var ease$1 = (t) => .5 - Math.cos(Math.PI * t) / 2;
	var pop = (el) => el.animate([{ scale: 1.18 }, { scale: 1 }], {
		duration: 420,
		easing: "cubic-bezier(0.3, 1.4, 0.5, 1)"
	});
	var RECOVERED = [
		"+$1,120",
		"+$3,240",
		"+$2,180",
		"+$860",
		"+$1,460",
		"+$640",
		"+$920"
	];
	var nextAmount = 1;
	/** Sizes the sign to its amount, so it stays centred on its post. */
	function fitSign(s, text) {
		const amount = s.part("amount");
		amount.textContent = text;
		const width = Math.ceil(amount.getComputedTextLength()) + 22;
		amount.textContent = "";
		const centre = 277.6;
		const edge = s.part("tag-edge");
		const face = s.part("tag-face");
		edge.setAttribute("x", String(centre - width / 2));
		edge.setAttribute("width", String(width));
		face.setAttribute("x", String(centre - width / 2 + 2.66));
		face.setAttribute("width", String(width - 5.32));
		amount.setAttribute("x", String(centre - width / 2 + 11));
	}
	/** Shows or hides a receipt's orange line, drawn across, or at once when instant. */
	function stamp(el, show, instant = false) {
		el.classList.toggle("is-instant", instant);
		el.classList.toggle("is-off", !show);
		if (instant) {
			el.getBoundingClientRect();
			el.classList.remove("is-instant");
		}
	}
	async function recover(s) {
		const paper = s.part("paper");
		const [printed, next] = [...paper.querySelectorAll(".mc-receipt")];
		const [printedStamp, nextStamp] = [...paper.querySelectorAll(".mc-stamp")];
		const amount = s.part("amount");
		if (!printed || !next || !printedStamp || !nextStamp) return s.wait(1e3);
		await s.wait(2200);
		amount.classList.add("is-out");
		await s.wait(350);
		amount.textContent = "";
		amount.classList.remove("is-out");
		const text = RECOVERED[nextAmount++ % RECOVERED.length];
		fitSign(s, text);
		await s.frames(2e3, (t) => {
			paper.style.translate = `0 ${(-41 * ease$1(t)).toFixed(2)}px`;
			printed.style.opacity = String(Math.max(0, 1 - t * 1.3));
		});
		stamp(printedStamp, false, true);
		paper.style.translate = "";
		printed.style.opacity = "";
		await s.wait(300);
		stamp(printedStamp, true);
		await s.wait(450);
		for (let i = 1; i <= text.length; i++) {
			amount.textContent = text.slice(0, i);
			await s.wait(70);
		}
	}
	async function match$1(s) {
		const docs = s.root.querySelector(".sk-docs");
		const doc = s.part("doc");
		const chip = s.part("chip");
		docs?.classList.remove("is-matched");
		on(doc, false);
		on(chip, false);
		await s.wait(1200);
		on(doc);
		await s.wait(1e3);
		docs?.classList.add("is-matched");
		await s.wait(500);
		on(chip);
		pop(chip);
		await s.wait(3400);
	}
	async function cash(s) {
		const tie = s.part("tie");
		const chip = s.part("chip");
		on(tie, false);
		on(chip, false);
		chip.textContent = "Approved";
		await s.wait(1600);
		on(tie);
		await s.wait(400);
		on(chip);
		pop(chip);
		await s.wait(1800);
		chip.textContent = "$38,000 sent";
		pop(chip);
		await s.wait(3e3);
	}
	var STORIES = {
		recover,
		match: match$1,
		cash
	};
	/** Starts each panel's story once it is on screen, and pauses it while it is off screen. */
	function startSolutionStories(panels) {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
		const stages = /* @__PURE__ */ new Map();
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) stages.get(entry.target)?.setRunning(entry.isIntersecting);
		}, { threshold: .25 });
		for (const panel of panels) {
			const story = STORIES[panel.dataset.story ?? ""];
			if (!story) continue;
			const stage = new Stage$1(panel);
			stages.set(panel, stage);
			panel.classList.add("is-staged");
			observer.observe(panel);
			(async () => {
				for (;;) await story(stage);
			})();
		}
		return () => observer.disconnect();
	}
	// src/learn-story.ts
	/**
	* Learns: each thread plays out like a live chat while it is on screen, then starts over.
	* The agent types (three dots), its message and the document it pulled come in, your reply
	* is typed, the verdict is stamped on the case (Approved / Corrected), the agent confirms,
	* and what it learned is written to memory, letter by letter. The second thread runs a little
	* behind the first.
	*
	* dark-grid.html holds the finished threads; without JS, or with reduced motion, that is what
	* shows. The earlier one-off row reveal is still in sections.css for that case.
	*/
	var sleep = (ms) => new Promise((done) => setTimeout(done, ms));
	function playThread(thread, lag) {
		const rows = [...thread.querySelectorAll(".learn-body > li")];
		const messages = rows.filter((row) => row.classList.contains("learn-msg"));
		const memory = thread.querySelector(".learn-memory");
		const tag = thread.querySelector(".hw-tag");
		const learned = memory?.querySelector("small");
		if (!memory || !tag || !learned || messages.length < 3) return;
		const lesson = learned.textContent ?? "";
		for (const message of messages) {
			const dots = document.createElement("span");
			dots.className = "msg-typing";
			dots.setAttribute("aria-hidden", "true");
			dots.append(document.createElement("i"), document.createElement("i"), document.createElement("i"));
			message.append(dots);
		}
		let visible = false;
		let resume = null;
		new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			if (visible && resume) {
				resume();
				resume = null;
			}
		}, { threshold: .35 }).observe(thread);
		const inView = () => visible ? Promise.resolve() : new Promise((done) => resume = done);
		/** Waits ms, then holds on until the thread is on screen again. */
		const beat = async (ms) => {
			await sleep(ms);
			await inView();
		};
		const reset = () => {
			rows.forEach((row) => row.classList.remove("is-typing", "is-in"));
			tag.classList.remove("is-in");
			memory.classList.remove("is-saved");
			learned.textContent = "";
		};
		const say = async (message, typing) => {
			message.classList.add("is-typing");
			await beat(typing);
			message.classList.remove("is-typing");
			message.classList.add("is-in");
		};
		reset();
		(async () => {
			await inView();
			await sleep(lag);
			for (;;) {
				await beat(500);
				await say(messages[0], 1100);
				await beat(1600);
				await say(messages[1], 900);
				await beat(500);
				tag.classList.add("is-in");
				await beat(1100);
				await say(messages[2], 900);
				await beat(900);
				memory.classList.add("is-in");
				await beat(350);
				memory.classList.add("is-saved");
				for (let i = 1; i <= lesson.length; i++) {
					learned.textContent = lesson.slice(0, i);
					await sleep(45);
				}
				await beat(5200);
				reset();
				await sleep(600);
			}
		})();
	}
	function startLearnStory(threads) {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let lag = 0;
		for (const thread of threads) {
			thread.closest(".learn-threads")?.classList.add("is-staged");
			playThread(thread, lag);
			lag += 2200;
		}
	}
	// src/win-tab.ts
	/**
	* The Cypress tab in the Learns title bar can be slid left and right along the bar, like a browser
	* tab, kept inside the bar. Let go, and it slides back to its place after the dots; it is
	* decoration, so nothing else moves.
	*/
	function startWinTab(tab) {
		const strip = tab.parentElement;
		if (!strip) return;
		tab.classList.add("is-draggable");
		let x = 0;
		let startX = 0;
		let startPointer = 0;
		const max = () => Math.max(0, Math.floor(strip.getBoundingClientRect().width - tab.getBoundingClientRect().width));
		const place = (next) => {
			x = Math.min(max(), Math.max(0, next));
			tab.style.transform = `translateX(${x}px)`;
		};
		tab.addEventListener("pointerdown", (event) => {
			if (event.button !== 0) return;
			tab.setPointerCapture(event.pointerId);
			tab.classList.remove("is-settling");
			tab.classList.add("is-dragging");
			startX = x;
			startPointer = event.clientX;
		});
		tab.addEventListener("pointermove", (event) => {
			if (!tab.hasPointerCapture(event.pointerId)) return;
			place(startX + event.clientX - startPointer);
		});
		const release = (event) => {
			if (!tab.hasPointerCapture(event.pointerId)) return;
			tab.releasePointerCapture(event.pointerId);
			tab.classList.remove("is-dragging");
			tab.classList.add("is-settling");
			place(0);
		};
		tab.addEventListener("pointerup", release);
		tab.addEventListener("pointercancel", release);
		addEventListener("resize", () => place(x));
	}
	// src/hero-field.ts
	/** How far from the pointer a stack still lifts, and how high the one right under it goes. */
	var REACH = 170;
	var LIFT = 8;
	/** The share of places the pointer comes onto that get money, and the least time between two falls (ms). */
	var CHANCE = .5;
	var PAUSE = 150;
	/** How long after its chance a place waits before the pointer coming onto it again gets another (ms). */
	var VISIT = 1500;
	/** While the pointer stays on a stack, another bundle every AGAIN ms, up to PILE of them. */
	var AGAIN = 650;
	var PILE = 3;
	/** A fall's length and the moment in it the bundle lands (the 0.8s and 64% of hero-drop in dark-grid.css). */
	var DROP = 800;
	var LAND = 512;
	var LEAVE = 450;
	var STAGGER = 90;
	/** How far a stack gives (px) when a bundle lands on it. */
	var THUD = 2.2;
	/** How far to either side of a gap's middle the pointer may be and still be on it. */
	var GAP_HALF = 22;
	var SVG$1 = "http://www.w3.org/2000/svg";
	function read(element, key) {
		const [x = 0, y = 0, foot = y] = (element.dataset[key] ?? "").split(" ").map(Number);
		return {
			x,
			y,
			foot
		};
	}
	/** The pieces that share a place, as one. */
	function places(svg, key) {
		const found = /* @__PURE__ */ new Map();
		for (const element of svg.querySelectorAll(`[data-${key}]`)) {
			const name = element.dataset[key] ?? "";
			const place = found.get(name) ?? {
				...read(element, key),
				elements: [],
				busy: false
			};
			place.elements.push(element);
			found.set(name, place);
		}
		return found;
	}
	/** How far a bundle falls onto a place: from below the stats where the copy lies over the field. */
	function fall(at) {
		return at.x > 300 && at.x < 1e3 ? Math.max(30, Math.min(150, at.y - 80)) : 150;
	}
	var group = () => document.createElementNS(SVG$1, "g");
	function startHeroField(svg) {
		const hero = svg?.closest(".grid-hero");
		const loose = svg?.querySelector("#wh-bundle");
		const aim = svg?.querySelector("#wh-aim");
		if (!svg || !hero || !loose || !aim) return;
		const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
		const width = svg.viewBox.baseVal.width;
		const step = Number(loose.dataset.step) || 10;
		const stacks = places(svg, "at");
		const gaps = [...places(svg, "gap").values()];
		const pieces = [];
		const own = /* @__PURE__ */ new Map();
		for (const stack of stacks.values()) {
			const mine = stack.elements.map((element) => ({
				element,
				...read(element, "at"),
				lift: 0,
				kick: 0,
				shown: 0
			}));
			own.set(stack, mine);
			pieces.push(...mine);
		}
		const piles = /* @__PURE__ */ new Map();
		let pointer = null;
		let frame = 0;
		let over = null;
		let wait = 0;
		let last = 0;
		const tried = /* @__PURE__ */ new Map();
		const tick = () => {
			frame = 0;
			let moving = false;
			for (const piece of pieces) {
				const near = pointer ? Math.max(0, 1 - Math.hypot(piece.x - pointer.x, piece.y - pointer.y) / REACH) : 0;
				const target = LIFT * near * near;
				if (piece.lift !== target) {
					const next = piece.lift + (target - piece.lift) * .16;
					piece.lift = Math.abs(target - next) < .05 ? target : next;
					if (piece.lift !== target) moving = true;
				}
				if (piece.kick) {
					piece.kick = Math.abs(piece.kick) < .05 ? 0 : piece.kick * .78;
					if (piece.kick) moving = true;
				}
				const offset = Math.round((piece.kick - piece.lift) * 100) / 100;
				if (offset === piece.shown) continue;
				piece.shown = offset;
				piece.element.style.transform = offset ? `translateY(${offset}px)` : "";
			}
			if (moving) frame = requestAnimationFrame(tick);
		};
		const run = () => {
			if (!calm && !frame) frame = requestAnimationFrame(tick);
		};
		const clear = (stack) => {
			const pile = piles.get(stack);
			if (!pile) return;
			pile.leaving = true;
			const gap = calm ? 0 : STAGGER;
			[...pile.slots].reverse().forEach((slot, k) => window.setTimeout(() => slot.classList.add("is-leaving"), k * gap));
			window.setTimeout(() => {
				pile.holder.remove();
				const k = pieces.indexOf(pile.piece);
				if (k >= 0) pieces.splice(k, 1);
				piles.delete(stack);
			}, (pile.slots.length - 1) * gap + (calm ? 0 : LEAVE));
		};
		const add = (stack) => {
			const top = stack.elements[stack.elements.length - 1];
			let pile = piles.get(stack);
			if (!top || pile?.leaving || pile && pile.slots.length >= PILE) return false;
			if (!pile) {
				const holder = group();
				holder.setAttribute("transform", `translate(${stack.x} ${stack.y})`);
				const lifted = group();
				holder.append(lifted);
				top.after(holder);
				const piece = {
					element: lifted,
					x: stack.x,
					y: stack.y,
					lift: own.get(stack)?.[0]?.lift ?? 0,
					kick: 0,
					shown: 0
				};
				pieces.push(piece);
				pile = {
					holder,
					piece,
					slots: [],
					timer: 0,
					leaving: false
				};
				piles.set(stack, pile);
			}
			const slot = group();
			slot.setAttribute("transform", `translate(0 ${-pile.slots.length * step})`);
			const bundle = loose.cloneNode(true);
			bundle.removeAttribute("id");
			bundle.removeAttribute("data-step");
			bundle.classList.add("h-drop");
			bundle.style.setProperty("--fall", `${fall(stack) + pile.slots.length * step}px`);
			if (!calm) {
				const mark = aim.cloneNode(true);
				mark.removeAttribute("id");
				slot.append(mark);
				window.setTimeout(() => mark.remove(), DROP);
			}
			slot.append(bundle);
			pile.piece.element.append(slot);
			pile.slots.push(slot);
			window.clearTimeout(pile.timer);
			pile.timer = window.setTimeout(() => clear(stack), 3800);
			if (!calm) window.setTimeout(() => {
				for (const piece of [...own.get(stack) ?? [], pile.piece]) piece.kick = THUD;
				run();
			}, LAND);
			run();
			return true;
		};
		const into = (gap) => {
			if (gap.busy) return;
			gap.busy = true;
			for (const element of gap.elements) {
				element.style.setProperty("--fall", `${fall(gap)}px`);
				element.classList.add("is-in");
			}
			window.setTimeout(() => {
				for (const element of gap.elements) element.classList.add("is-leaving");
				window.setTimeout(() => {
					for (const element of gap.elements) element.classList.remove("is-in", "is-leaving");
					gap.busy = false;
				}, calm ? 0 : LEAVE);
			}, 3800);
		};
		/**
		* The place the pointer is on. A gap is empty, so the pointer goes through it to the stack behind:
		* of the stack it touches and the gap it is within, the one in front is the one it is on.
		*/
		const find = (event, at) => {
			const touched = event.target instanceof Element ? event.target.closest("[data-at]") : null;
			const stack = touched ? stacks.get(touched.dataset.at ?? "") ?? null : null;
			const gap = gaps.filter((g) => Math.abs(at.x - g.x) < GAP_HALF && at.y > g.y - 6 && at.y < g.foot + 6).sort((a, b) => b.foot - a.foot)[0];
			return gap && (!stack || gap.foot > stack.foot) ? gap : stack;
		};
		const rest = (place) => {
			wait = 0;
			if (over !== place) return;
			last = performance.now();
			if (!own.has(place)) into(place);
			else if (add(place)) wait = window.setTimeout(() => rest(place), AGAIN);
		};
		const follow = (event) => {
			const box = svg.getBoundingClientRect();
			const scale = width / box.width;
			const at = {
				x: (event.clientX - box.left) * scale,
				y: (event.clientY - box.top) * scale
			};
			const place = find(event, at);
			if (place !== over) {
				over = place;
				window.clearTimeout(wait);
				const now = performance.now();
				if (place && now - (tried.get(place) ?? -Infinity) > VISIT) {
					tried.set(place, now);
					if (now - last > PAUSE && Math.random() < CHANCE) rest(place);
				}
			}
			if (calm) return;
			pointer = at;
			run();
		};
		const release = () => {
			pointer = null;
			over = null;
			window.clearTimeout(wait);
			run();
		};
		hero.addEventListener("pointermove", follow, { passive: true });
		hero.addEventListener("pointerleave", release);
		hero.addEventListener("pointercancel", release);
	}
	// src/wire-objects.ts
	function startWireObjects(arts) {
		const still = matchMedia("(prefers-reduced-motion: reduce)");
		arts.forEach((art) => {
			const svg = art.querySelector("svg.wire");
			if (!svg) return;
			const busy = /* @__PURE__ */ new Set();
			let on = "";
			/** Restart a part's animation from the top: the receipt printing, or the coin dropping. */
			const replay = (part) => {
				if (part.classList.contains("w-drop")) {
					part.style.animation = "none";
					part.getBoundingClientRect();
					part.style.animation = "";
					return;
				}
				part.classList.remove("is-play");
				part.getBoundingClientRect();
				part.classList.add("is-play");
			};
			/** An object plays its part, then sends a traveler down each arc that starts at it. */
			const run = (obj) => {
				if (still.matches || busy.has(obj)) return;
				busy.add(obj);
				window.setTimeout(() => busy.delete(obj), 1800);
				svg.querySelectorAll(`[data-obj="${obj}"] :is(.w-receipt, .w-drop)`).forEach(replay);
				svg.querySelectorAll(`animateMotion[data-from="${obj}"]`).forEach((motion) => {
					const delay = Number(motion.dataset.delay ?? 0);
					const dur = Number(motion.dataset.dur ?? 1);
					const dot = motion.parentElement;
					motion.beginElementAt(delay);
					window.setTimeout(() => dot?.classList.add("is-going"), delay * 1e3);
					window.setTimeout(() => {
						dot?.classList.remove("is-going");
						const to = motion.dataset.to;
						if (to) run(to);
					}, (delay + dur) * 1e3);
				});
			};
			const leave = () => {
				if (!on) return;
				svg.querySelectorAll(`[data-obj="${on}"]`).forEach((piece) => piece.classList.remove("is-hover"));
				delete svg.dataset.hover;
				on = "";
			};
			svg.addEventListener("pointerover", (event) => {
				const obj = event.target.closest("[data-act]")?.dataset.obj ?? "";
				if (obj === on) return;
				leave();
				if (!obj) return;
				on = obj;
				svg.dataset.hover = obj;
				svg.querySelectorAll(`[data-obj="${obj}"]`).forEach((part) => part.classList.add("is-hover"));
				run(obj);
			});
			svg.addEventListener("pointerleave", leave);
			const agreement = svg.querySelector(".w-agreement");
			if (agreement) startDocDrag(svg, agreement, replay);
		});
	}
	/** The agreement in Match: dragged along the line from where it floats to where it lies on the deduction. */
	function startDocDrag(svg, doc, replay) {
		const dx = parseFloat(doc.style.getPropertyValue("--dx")) || 0;
		const dy = parseFloat(doc.style.getPropertyValue("--dy")) || 0;
		const len2 = dx * dx + dy * dy;
		if (!len2) return;
		const ties = svg.querySelectorAll(".w-guide.is-flow");
		const stamp = svg.querySelector(".w-stamp");
		let t = 0;
		let from = {
			x: 0,
			y: 0,
			t: 0
		};
		let last = {
			t: 0,
			at: 0,
			v: 0
		};
		const set = (next) => {
			t = next;
			doc.style.transform = `translate(${(dx * t).toFixed(2)}px, ${(dy * t).toFixed(2)}px)`;
			ties.forEach((tie) => tie.style.opacity = String(Math.max(0, 1 - t * 1.6)));
		};
		/** The pointer in the drawing's own units. */
		const local = (event) => {
			const ctm = svg.getScreenCTM();
			if (!ctm) return {
				x: 0,
				y: 0
			};
			const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
			return {
				x: p.x,
				y: p.y
			};
		};
		doc.addEventListener("pointerdown", (event) => {
			event.preventDefault();
			try {
				doc.setPointerCapture(event.pointerId);
			} catch {}
			doc.classList.add("is-dragging");
			const p = local(event);
			from = {
				x: p.x,
				y: p.y,
				t
			};
			last = {
				t,
				at: event.timeStamp,
				v: 0
			};
		});
		doc.addEventListener("pointermove", (event) => {
			if (!doc.classList.contains("is-dragging")) return;
			const p = local(event);
			const along = ((p.x - from.x) * dx + (p.y - from.y) * dy) / len2;
			const next = Math.min(1, Math.max(0, from.t + along));
			const dt = event.timeStamp - last.at;
			if (dt > 0) last = {
				t: next,
				at: event.timeStamp,
				v: .7 * ((next - last.t) / dt) + .3 * last.v
			};
			set(next);
		});
		const release = () => {
			if (!doc.classList.contains("is-dragging")) return;
			doc.classList.remove("is-dragging");
			const end = Math.abs(last.v) > .002 ? last.v > 0 ? 1 : 0 : t > .5 ? 1 : 0;
			const landed = end === 1 && from.t < 1;
			set(end);
			if (landed && stamp) window.setTimeout(() => replay(stamp), 450);
		};
		doc.addEventListener("pointerup", release);
		doc.addEventListener("pointercancel", release);
	}
	// src/bento-chart.ts
	/** Thousands of dollars recovered each month, March to November. */
	var MONTHS = [
		{
			month: "Mar",
			value: 12.4
		},
		{
			month: "Apr",
			value: 15.1
		},
		{
			month: "May",
			value: 18.6
		},
		{
			month: "Jun",
			value: 21.3
		},
		{
			month: "Jul",
			value: 24.9
		},
		{
			month: "Aug",
			value: 28.2
		},
		{
			month: "Sep",
			value: 33.5
		},
		{
			month: "Oct",
			value: 37.8
		},
		{
			month: "Nov",
			value: 41.6
		}
	];
	Math.round((MONTHS[MONTHS.length - 1].value / MONTHS[0].value - 1) * 100);
	// src/bento-stories.ts
	/**
	* The Industries cards each play what their title says, on a loop, while they are on screen.
	* The moment the goal is reached gets its own beat: the token dips, a ring spreads, and the
	* figure turns vermilion.
	*
	*  chart     Cash back, month after month. The months rise one by one and the figure counts up
	*            beside them, to November's record: "Up 235% since March". Then it starts over.
	*  ask       Ask, don't dig. The question is typed, the records are searched, the three that
	*            answer it light up, and the signed POD comes up as the answer.
	*  portals   Deductions pulled from retailer portals. Each portal sends its batch into the block
	*            and the count adds up, to 142 deductions from 5 of 5 portals.
	*  match     Each line matched to its document. Three deductions in turn: the short line and the
	*            line in its document light up, the link is drawn, and the check lands.
	*  disputes  Disputes filed, cash returned. The list stops at each Filed dispute, the cash comes
	*            back (Filed turns into the amount), and the list runs on to the next one.
	*
	* The cards mark their moving parts with data-story / data-part (see dark-grid.html), and the
	* chart is drawn from a state by src/bento-chart.ts. Without JS, or with reduced motion, every
	* card shows its finished state. Names and amounts are illustrative.
	*/
	var SVG = "http://www.w3.org/2000/svg";
	var ease = (t) => .5 - Math.cos(Math.PI * t) / 2;
	var easeOut = (t) => 1 - (1 - t) ** 3;
	function el(name, attrs = {}) {
		const node = document.createElementNS(SVG, name);
		for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
		return node;
	}
	/** One card's clock: it only runs while the card is on screen. */
	var Stage = class {
		svg;
		running = false;
		waiting = [];
		constructor(svg) {
			this.svg = svg;
		}
		setRunning(on) {
			this.running = on;
			if (!on) return;
			const resume = this.waiting;
			this.waiting = [];
			resume.forEach((go) => go());
		}
		part(name) {
			const found = this.svg.querySelector(`[data-part="${name}"]`);
			if (!found) throw new Error(`Missing data-part="${name}" in a bento card`);
			return found;
		}
		parts(name) {
			return [...this.svg.querySelectorAll(`[data-part="${name}"]`)];
		}
		/** Runs fn(t) for t from 0 to 1 over ms, counting only time the card is on screen. */
		frames(ms, fn) {
			return new Promise((resolve) => {
				let elapsed = 0;
				let last = null;
				const step = (now) => {
					if (!this.running) {
						last = null;
						this.waiting.push(() => requestAnimationFrame(step));
						return;
					}
					if (last !== null) elapsed += Math.min(now - last, 64);
					last = now;
					const t = Math.min(1, elapsed / ms);
					fn(t);
					if (t < 1) requestAnimationFrame(step);
					else resolve();
				};
				requestAnimationFrame(step);
			});
		}
		wait(ms) {
			return this.frames(ms, () => {});
		}
		fade(targets, to, ms = 300) {
			const from = targets.map((t) => Number(t.style.opacity || 1));
			return this.frames(ms, (t) => {
				targets.forEach((target, i) => target.style.opacity = String(from[i] + (to - from[i]) * t));
			});
		}
		/** The token dips as something lands on it. Uses `translate` so it leaves a transform attribute alone. */
		hit(part) {
			part.animate([
				{ translate: "0 0" },
				{
					translate: "0 3px",
					offset: .3
				},
				{ translate: "0 0" }
			], {
				duration: 460,
				easing: "ease-out"
			});
		}
		/** A ring spreads from a shape: a copy of its outline that grows and fades. */
		ring(layer, shape, { scale = 1.6, duration = 1100 } = {}) {
			const ring = shape.cloneNode(false);
			ring.removeAttribute("data-part");
			ring.setAttribute("class", "f-ring");
			layer.append(ring);
			ring.animate([{
				opacity: .9,
				transform: "scale(1)"
			}, {
				opacity: 0,
				transform: `scale(${scale})`
			}], {
				duration,
				easing: "cubic-bezier(0.2, 0.6, 0.3, 1)"
			}).finished.then(() => ring.remove(), () => ring.remove());
		}
		/** A token pops in: grows from 60% and fades in, on its own centre. */
		pop(part, ms = 380) {
			part.style.transformBox = "fill-box";
			part.style.transformOrigin = "center";
			return this.frames(ms, (t) => {
				const k = easeOut(t);
				part.style.opacity = String(Math.min(1, t * 2));
				part.style.transform = `scale(${.6 + .4 * k + .08 * Math.sin(Math.PI * t)})`;
			});
		}
	};
	async function chart(s, control) {
		const shown = control.shown();
		const grown = MONTHS.map(() => 0);
		let value = 0;
		control.set({
			grown: [...grown],
			value: 0,
			at: -1,
			done: false
		});
		await s.wait(500);
		for (const i of shown) {
			const from = value;
			await s.frames(700, (t) => {
				const k = easeOut(t);
				grown[i] = k;
				value = from + (MONTHS[i].value - from) * k;
				control.set({
					grown: [...grown],
					value,
					at: i
				});
			});
			await s.wait(i === shown[shown.length - 1] ? 300 : 420);
		}
		control.set({ done: true });
		control.celebrate();
		await s.wait(3400);
		control.set({
			at: -1,
			done: false
		});
		const top = [...grown];
		await s.frames(700, (t) => {
			const k = 1 - ease(t);
			control.set({ grown: top.map((g) => g * k) });
		});
		await s.wait(500);
	}
	var QUESTION = "Q: why did Target short-pay?";
	async function ask(s) {
		const records = s.parts("record");
		const link = s.part("link");
		const fx = s.part("fx");
		const question = s.part("question");
		const answer = s.part("answer");
		const chip = answer.querySelector("polygon");
		records.forEach((r) => r.classList.remove("is-hit"));
		link.style.opacity = "0";
		answer.style.opacity = "0";
		question.textContent = "Q:";
		await s.wait(600);
		for (let i = 3; i <= 28; i++) {
			question.textContent = QUESTION.slice(0, i);
			await s.wait(38);
		}
		await s.wait(400);
		for (const record of records) {
			record.classList.add("is-scan");
			await s.wait(200);
			record.classList.remove("is-scan");
			if (record.hasAttribute("data-hit")) record.classList.add("is-hit");
		}
		await s.wait(250);
		const length = link.getTotalLength();
		const dot = el("circle", {
			class: "b-dot",
			r: 3.5
		});
		fx.append(dot);
		await s.frames(700, (t) => {
			const p = link.getPointAtLength(length * ease(t));
			dot.setAttribute("cx", p.x.toFixed(1));
			dot.setAttribute("cy", p.y.toFixed(1));
			link.style.opacity = String(Math.min(1, t * 2));
		});
		dot.remove();
		if (chip) s.ring(fx, chip, { scale: 1.4 });
		await s.pop(answer);
		await s.wait(2800);
		await s.fade([answer, link], 0, 400);
		records.forEach((r) => r.classList.remove("is-hit"));
		question.textContent = "Q:";
		await s.wait(700);
	}
	async function portals(s) {
		const feeds = s.parts("feed");
		const tags = s.parts("portal");
		const fx = s.part("fx");
		const count = s.part("count");
		const synced = s.part("synced");
		const block = s.part("block");
		const top = block.querySelector(".hive-top");
		let total = 0;
		let done = 0;
		const show = () => {
			count.textContent = `${total} deductions`;
			synced.textContent = `${done} of ${feeds.length} portals synced`;
		};
		show();
		synced.classList.remove("is-done");
		feeds.forEach((f) => f.style.opacity = "0.3");
		await s.wait(700);
		const runs = feeds.map(async (feed, i) => {
			await s.wait(i * 380);
			const batch = Number(feed.dataset.count ?? 0);
			const length = feed.getTotalLength();
			const dot = el("circle", {
				class: "b-dot",
				r: 3.5
			});
			fx.append(dot);
			feed.style.opacity = "1";
			if (tags[i]) s.hit(tags[i]);
			await s.frames(1100, (t) => {
				const p = feed.getPointAtLength(length * ease(t));
				dot.setAttribute("cx", p.x.toFixed(1));
				dot.setAttribute("cy", p.y.toFixed(1));
				dot.style.opacity = String(Math.min(1, t * 4));
			});
			dot.remove();
			s.hit(block);
			const from = total;
			done += 1;
			await s.frames(300, (t) => {
				total = Math.round(from + batch * t);
				show();
			});
		});
		await Promise.all(runs);
		synced.classList.add("is-done");
		if (top) s.ring(fx, top, {
			scale: 1.8,
			duration: 1300
		});
		await s.wait(2600);
		await s.fade(feeds, .3, 400);
		total = 0;
		done = 0;
		show();
		synced.classList.remove("is-done");
		await s.wait(500);
	}
	/** The deductions the card runs through, each with the document that backs it. */
	var MATCHES = [
		{
			"d-head": "Deduction #2041",
			"d-sub": "Target · short ship",
			"d-amount": "$1,200",
			"d-line": "48 cases short",
			"p-head": "Proof of delivery",
			"p-sub": "Target DC · Denver",
			"p-line": "48 / 48 cases",
			"p-foot": "Signed 03/14"
		},
		{
			"d-head": "Deduction #2038",
			"d-sub": "Walmart · promo",
			"d-amount": "$2,400",
			"d-line": "Promo 22-B",
			"p-head": "Promo agreement",
			"p-sub": "Walmart · spring",
			"p-line": "Promo 22-B",
			"p-foot": "Signed 01/20"
		},
		{
			"d-head": "Deduction #2035",
			"d-sub": "Kroger · pricing",
			"d-amount": "$860",
			"d-line": "$14.20 a case",
			"p-head": "Price list Q1",
			"p-sub": "Kroger · contract",
			"p-line": "$14.20 a case",
			"p-foot": "Updated 01/02"
		}
	];
	async function match(s, round) {
		const set = MATCHES[round % MATCHES.length];
		const texts = Object.keys(set).map((key) => s.part(key));
		const dLine = s.part("d-line");
		const pLine = s.part("p-line");
		const line = s.part("match");
		const badge = s.part("badge");
		const hex = badge.querySelector(".iso-badge-hex");
		const fx = s.part("fx");
		Object.entries(set).forEach(([key, text]) => s.part(key).textContent = text);
		line.style.strokeDashoffset = "1";
		badge.style.opacity = "0";
		await s.fade(texts, 1, 350);
		await s.wait(500);
		dLine.classList.add("is-mark");
		await s.wait(550);
		pLine.classList.add("is-mark");
		await s.wait(350);
		await s.frames(700, (t) => line.style.strokeDashoffset = String(1 - ease(t)));
		if (hex) s.ring(fx, hex, { scale: 1.7 });
		await s.pop(badge);
		s.hit(badge);
		await s.wait(2e3);
		await s.fade([
			...texts,
			badge,
			line
		], 0, 400);
		dLine.classList.remove("is-mark");
		pLine.classList.remove("is-mark");
		line.style.opacity = "1";
		await s.wait(300);
	}
	var CASES = [
		["Target · short ship", "$1,200"],
		["Walmart · promo", "$2,400"],
		["Kroger · pricing", "$860"],
		["UNFI · unsaleables", "$410"],
		["KeHE · pricing", "$1,150"],
		["Costco · short ship", "$3,240"]
	];
	/** Space between the rows, in the floor's units. */
	var ROW = 44;
	/** Where a Filed dispute stops: the middle of the card. */
	var FOCUS = 80;
	/** The stretch of the floor that can show on the card. */
	var ABOVE = -180;
	var BELOW = 380;
	var mod = (n, m) => (n % m + m) % m;
	var kind = (k) => [
		"paid",
		"filed",
		"review",
		"paid",
		"filed"
	][mod(k, 5)];
	/** The list as one endless run of disputes; row k sits at k × ROW minus how far it has run. */
	function disputes(s) {
		const drift = s.svg.querySelector(".iso-drift");
		if (!drift) throw new Error("Missing .iso-drift in the disputes card");
		drift.replaceChildren();
		const rows = /* @__PURE__ */ new Map();
		let run = 0;
		let paidUpTo = Math.ceil(FOCUS / ROW) - 1;
		const setStatus = (k, row) => {
			const status = kind(k);
			const paid = status === "paid" || status === "filed" && k <= paidUpTo;
			row.chip.setAttribute("class", paid ? "iso-chip-hot" : status === "review" ? "iso-chip-stone" : "iso-chip");
			row.label.setAttribute("class", paid ? "iso-text iso-text-on" : "iso-text");
			row.label.textContent = paid ? `+${CASES[mod(k, CASES.length)][1]}` : status === "review" ? "In review" : "Filed";
		};
		const place = () => {
			const first = Math.ceil((run + ABOVE) / ROW);
			const last = Math.floor((run + BELOW) / ROW);
			for (const [k, row] of rows) if (k < first || k > last) {
				row.g.remove();
				rows.delete(k);
			}
			for (let k = first; k <= last; k++) {
				let row = rows.get(k);
				if (!row) {
					const g = el("g");
					const id = el("text", {
						class: "iso-label",
						x: 0,
						y: 0
					});
					id.textContent = `#${2030 + k}`;
					const name = el("text", {
						class: "iso-text",
						x: 46,
						y: 0
					});
					name.textContent = CASES[mod(k, CASES.length)][0];
					const chip = el("polygon", { points: "200,-4 208,-14 276,-14 284,-4 276,6 208,6" });
					const label = el("text", {
						x: 212,
						y: 0
					});
					g.append(id, name, chip, label);
					row = {
						g,
						chip,
						label
					};
					setStatus(k, row);
					rows.set(k, row);
					drift.append(g);
				}
				row.g.setAttribute("transform", `translate(0 ${(k * ROW - run).toFixed(1)})`);
			}
		};
		place();
		return async () => {
			let next = paidUpTo + 1;
			while (kind(next) !== "filed") next++;
			const from = run;
			const to = next * ROW - FOCUS;
			await s.frames(600 + (to - from) * 14, (t) => {
				run = from + (to - from) * ease(t);
				place();
			});
			await s.wait(500);
			paidUpTo = next;
			const row = rows.get(next);
			if (row) {
				setStatus(next, row);
				s.ring(row.g, row.chip, { scale: 1.5 });
				for (const piece of [row.chip, row.label]) {
					piece.style.transformBox = "fill-box";
					piece.style.transformOrigin = "center";
					piece.animate([
						{ scale: "1" },
						{
							scale: "1.12",
							offset: .35
						},
						{ scale: "1" }
					], {
						duration: 420,
						easing: "ease-out"
					});
				}
			}
			await s.wait(1400);
		};
	}
	/**
	* Starts each card's story once it is on screen, and pauses it while it is off screen. The chart
	* is optional: only the cards that are on the page play.
	*/
	function startBentoStories(cards, chartSvg, control) {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
		const stages = /* @__PURE__ */ new Map();
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) stages.get(entry.target)?.setRunning(entry.isIntersecting);
		}, { threshold: .25 });
		const stage = (svg) => {
			const s = new Stage(svg);
			stages.set(svg, s);
			svg.classList.add("is-staged");
			observer.observe(svg);
			return s;
		};
		if (chartSvg && control) {
			const c = stage(chartSvg);
			control.set({
				grown: MONTHS.map(() => 0),
				value: 0,
				at: -1,
				done: false
			});
			(async () => {
				await c.wait(600);
				for (;;) await chart(c, control);
			})();
		}
		for (const svg of cards) {
			const name = svg.dataset.story;
			if (name !== "ask" && name !== "portals" && name !== "match" && name !== "disputes") continue;
			const s = stage(svg);
			(async () => {
				const step = name === "disputes" ? disputes(s) : null;
				await s.wait(600);
				for (let round = 0;; round++) if (step) await step();
				else if (name === "ask") await ask(s);
				else if (name === "portals") await portals(s);
				else await match(s, round);
			})();
		}
		return () => observer.disconnect();
	}
	// src/use-cases.ts
	/**
	* Use cases (#use-cases): opens a case from the list on click or with the arrow keys, and steps to
	* the next one when the open step bar (.uc-bar, a CSS animation) fills. The timer holds while the
	* section is out of view or the pointer rests on it; with reduced motion the bar doesn't run, so it
	* never steps. Each case's title and copy, step bar, list row and screen share its index.
	*/
	function startUseCases(root) {
		if (!root) return;
		const all = (selector) => [...root.querySelectorAll(selector)];
		const items = all(".uc-item");
		const tabs = items.map((item) => item.querySelector(".uc-tab"));
		const parts = [
			items,
			all(".uc-copy"),
			all(".uc-steps i"),
			all(".uc-pane")
		];
		const panes = parts[3];
		let open = Math.max(0, items.findIndex((item) => item.classList.contains("is-active")));
		const select = (index, focus = false) => {
			open = (index + items.length) % items.length;
			for (const group of parts) group.forEach((el, i) => el.classList.toggle("is-active", i === open));
			tabs.forEach((tab, i) => {
				tab.setAttribute("aria-selected", String(i === open));
				tab.tabIndex = i === open ? 0 : -1;
			});
			panes.forEach((pane, i) => pane.hidden = i !== open);
			if (focus) tabs[open].focus();
		};
		tabs.forEach((tab, i) => {
			tab.addEventListener("click", () => select(i));
			tab.addEventListener("keydown", (event) => {
				const step = {
					ArrowDown: 1,
					ArrowRight: 1,
					ArrowUp: -1,
					ArrowLeft: -1
				}[event.key];
				if (!step) return;
				event.preventDefault();
				select(open + step, true);
			});
		});
		root.addEventListener("animationend", (event) => {
			if (event.target.classList.contains("uc-bar")) select(open + 1);
		});
		root.classList.add("is-paused");
		new IntersectionObserver(([entry]) => root.classList.toggle("is-paused", !entry.isIntersecting), { threshold: .3 }).observe(root);
		root.addEventListener("pointerenter", () => root.classList.add("is-held"));
		root.addEventListener("pointerleave", () => root.classList.remove("is-held"));
		select(open);
	}
	// src/dark-grid.ts
	function find(selector) {
		const element = document.querySelector(selector);
		if (!element) throw new Error(`Missing ${selector}`);
		return element;
	}
	find(".nav-logo").innerHTML = logo_default;
	document.querySelectorAll(".agent-mark").forEach((avatar) => {
		avatar.innerHTML = logo_default;
		avatar.querySelector("svg")?.setAttribute("viewBox", "0 0 290 277");
	});
	var toggle = find(".grid-nav-toggle");
	var links = find(".grid-nav-links");
	toggle.addEventListener("click", () => {
		const open = links.classList.toggle("is-open");
		toggle.setAttribute("aria-expanded", String(open));
	});
	startHeroField(document.querySelector(".hero-wire"));
	startReveals();
	startSolutionStories(document.querySelectorAll(".sk[data-story]"));
	startWireObjects(document.querySelectorAll(".sol-art"));
	startBentoStories(document.querySelectorAll(".b-iso[data-story]"));
	startUseCases(document.querySelector(".uc"));
	startLearnStory(document.querySelectorAll(".learn-thread"));
	startWinTab(find(".win-tab.is-active"));
})();
