// Index 2's behaviour: the logo in the nav, the menu on small screens, and the cards in "See exactly
// how Cypress gets your cash back" coming into view. One plain script, loaded with defer.
(function() {
	// The Cypress logo, drawn into the nav.
	var logo_default = "<svg viewBox=\"0 0 1450 277\" fill=\"currentColor\" aria-hidden=\"true\"><path fill-rule=\"evenodd\" d=\"M782.641 56.4268C787.328 56.0182 792.325 56.1915 797.012 56.6602C815.857 58.5109 833.162 67.852 845.044 82.5853C874.697 119.27 868.131 187.186 824.737 210.383C794.436 226.579 759.854 222.333 738.056 195.099L738.114 230.622L738.075 276.534H700.646L700.724 59.7397L737.01 59.7581L737.049 80.7259C750.238 64.1769 762.101 58.8411 782.641 56.4268ZM781.392 88.4023C838.953 91.2659 840.551 182.998 783.106 187.135C725.089 186.377 719.84 93.6162 781.392 88.4023Z\"/><path fill-rule=\"evenodd\" d=\"M1061.96 56.4444C1064.4 56.2991 1066.85 56.2139 1069.31 56.1888C1108.07 55.9835 1137.3 80.6757 1144.82 118.442C1146.9 128.884 1146.93 136.928 1146.9 147.446L1025.21 147.418C1025.71 150.063 1026.31 152.688 1027 155.287C1028.2 159.713 1029.82 164.716 1032.46 168.442C1053.92 198.759 1090.74 196.973 1108.93 165.478L1117.59 168.487L1142.52 176.622C1104.61 246.901 996.647 228.24 988.764 148.316C983.951 99.4345 1012.08 61.3523 1061.96 56.4444ZM1060.42 86.2795C1088.52 84.3902 1101.92 94.4848 1108.97 121.773H1076.27L1026.04 121.775C1031.74 101.783 1039.07 91.4072 1060.42 86.2795Z\"/><path d=\"M1376.02 56.4465C1409.98 53.644 1434.98 65.625 1446.95 98.048L1413.09 108.508C1408.83 95.9601 1400.73 86.1366 1387 85.2438C1349.14 82.7811 1344.23 114.531 1384.96 120.134C1413.17 125.872 1450.47 132.759 1449.9 169.15C1449.28 208.368 1415.09 218.99 1381.93 219.701C1347.52 218.444 1324.08 206.991 1313.71 173.035L1348.95 163.336C1354.15 181.934 1362.94 188.763 1382.45 191.098C1394.67 192.561 1414.88 186.2 1413.12 171.243C1411.23 155.15 1370.1 150.124 1356.35 146.428C1321.94 137.175 1307.78 107.117 1329.33 77.3678C1339.27 63.662 1358.65 58.238 1376.02 56.4465Z\"/><path d=\"M1224.49 56.4517C1256.76 52.5161 1283.93 66.9898 1294.61 98.0037C1283.79 101.671 1271.88 105.113 1260.89 108.511C1255.16 90.3088 1244.21 83.6831 1224.9 84.9207C1216.04 85.4882 1204.35 90.7969 1204.95 101.325C1205.83 116.903 1225.21 118.131 1236.84 120.912C1264.4 126.64 1296.81 133.277 1297.68 168.118C1298 180.967 1294.74 190.765 1285.98 200.372C1271.34 216.244 1250.44 219.154 1229.95 219.695C1195.69 218.458 1171.87 207.107 1161.45 173.167L1196.64 163.513C1199.39 172.003 1201.25 177.161 1208.48 183.135C1220.33 192.929 1246.36 195.955 1256.73 182.505C1259.27 179.215 1261.07 174.12 1259.94 170.049C1255.06 153.908 1223.77 151.16 1206.57 147.043C1171.52 138.658 1155.29 108.744 1177.05 77.5298C1186.77 63.5704 1206.74 58.2268 1224.49 56.4517Z\"/><path d=\"M432.712 56.4562C468.975 52.7675 501.212 72.4744 513.355 106.884C502.086 110.967 489.821 114.847 478.397 118.689C468.993 96.4123 450.916 81.2491 425.265 90.4227C373.202 109.045 392.903 204.534 453.497 185.42C465.177 181.735 471.038 173.08 476.061 162.792C476.755 160.973 477.522 159.372 478.341 157.616C482.133 156.271 508.153 166.204 514.056 168.267C503.439 197.524 482.797 213.761 452.371 218.424C340.054 235.639 318.76 67.2838 432.712 56.4562Z\"/><path d=\"M642.892 59.709L683.507 59.7206C652.77 131.211 623.204 204.565 593.233 276.515C581.796 277.28 565.846 276.806 554.08 276.767C585.088 205.759 614.034 131.616 642.892 59.709Z\"/><path d=\"M964.457 57.2968C969.619 56.6993 975.516 56.9152 980.765 56.9346L980.813 93.0404C955.47 89.2743 930.98 99.945 926.97 126.181C922.835 153.271 924.84 188.88 924.966 216.545C917.945 216.516 892.118 218.028 887.75 215.083L887.402 211.256L887.382 59.6839L923.136 59.7459C923.203 68.935 923.513 78.3953 923.717 87.6057C933.991 68.6416 943.511 61.2382 964.457 57.2968Z\"/><path d=\"M516.844 59.7832L557.731 59.6582C569.361 89.695 582.715 121.005 594.936 150.953L582.037 181.056L575.229 196.574C569.051 184.197 561.139 164.252 555.6 151.312L516.844 59.7832Z\"/><path d=\"M266.895 100.714L243.168 94.3652C249.04 91.3762 253.775 86.3768 256.473 79.8698C260.97 68.9982 258.616 57.095 250.283 48.7892L214.098 12.6034C202.988 1.49376 184.895 1.49376 173.759 12.6034L156.38 29.9821C156.724 23.3957 154.767 16.8092 150.482 11.2015C143.313 1.86409 131.833 -2.02429 120.459 1.01763L71.0212 14.2699C55.838 18.3434 46.7916 34.0027 50.8651 49.2124L57.2399 72.9659C51.7115 69.3685 45.0193 67.7549 38.0361 68.6807C26.3709 70.2149 17.2452 78.2298 14.2032 89.5775L0.977447 138.963C-3.09609 154.146 5.95034 169.832 21.1335 173.905L44.8606 180.253C38.9883 183.242 34.2535 188.242 31.5555 194.749C27.0587 205.62 29.4129 217.524 37.7451 225.829L73.9309 262.015C79.4857 267.57 86.7863 270.347 94.0869 270.347C101.388 270.347 108.688 267.57 114.243 262.015L131.622 244.637C131.278 251.223 133.235 257.809 137.52 263.417C143.075 270.638 151.222 274.633 159.898 274.633C162.411 274.633 164.977 274.289 167.516 273.627L216.954 260.375C232.138 256.302 241.184 240.642 237.111 225.433L230.736 201.679C235.232 204.589 240.47 206.229 246.025 206.229C247.321 206.229 248.617 206.15 249.94 205.964C261.605 204.43 270.73 196.415 273.772 185.068L287.025 135.63C291.098 120.446 282.052 104.761 266.869 100.687L266.895 100.714ZM185.398 129.255L200.343 155.124C200.343 155.124 200.184 155.098 200.105 155.072C188.466 153.537 177.568 158.907 171.669 169.091L156.724 194.96C156.724 194.96 156.671 194.802 156.645 194.722C152.148 183.851 142.044 177.106 130.299 177.106H100.435C100.435 177.106 100.541 176.973 100.594 176.921C107.762 167.583 108.556 155.468 102.657 145.284L87.7121 119.415C87.7121 119.415 87.8708 119.441 87.9502 119.468C89.2728 119.653 90.5689 119.732 91.865 119.732C101.996 119.732 111.148 114.495 116.359 105.448L131.304 79.5788C131.304 79.5788 131.357 79.7375 131.384 79.8168C135.88 90.6884 145.985 97.4336 157.729 97.4336H187.593C187.593 97.4336 187.487 97.5658 187.435 97.6187C180.266 106.956 179.473 119.071 185.371 129.255H185.398ZM74.0102 25.2737L123.448 12.0215C131.595 9.85246 138.076 13.7408 141.462 18.1318C144.821 22.5228 146.911 29.7969 142.705 37.0976L106.519 99.7613C102.313 107.062 94.9334 108.887 89.4579 108.173C83.9825 107.459 77.3431 103.782 75.1741 95.6349L61.9219 46.1969C59.4883 37.0711 64.9109 27.6808 74.0102 25.2473V25.2737ZM106.202 253.947C99.536 260.613 88.6644 260.613 81.9986 253.947L45.8129 217.762C39.8612 211.81 39.9935 204.219 42.1096 199.113C44.2258 194.008 49.4896 188.559 57.9277 188.559H130.299C138.737 188.559 144.001 194.008 146.117 199.113C148.233 204.219 148.366 211.81 142.414 217.762L106.228 253.947H106.202ZM276.047 132.667L262.795 182.105C260.6 190.252 253.987 193.929 248.511 194.643C243.036 195.357 235.682 193.532 231.45 186.231L195.264 123.568C191.058 116.267 193.148 108.966 196.507 104.602C199.205 101.084 203.94 97.8568 209.892 97.8568C211.347 97.8568 212.907 98.042 214.494 98.4917L263.932 111.744C273.058 114.177 278.481 123.594 276.021 132.694L276.047 132.667Z\"/></svg>";

	// The page.
	function find(selector) {
		const element = document.querySelector(selector);
		if (!element) throw new Error(`Missing ${selector}`);
		return element;
	}
	find(".nav-logo").innerHTML = logo_default;
	var toggle = find(".grid-nav-toggle");
	var links = find(".grid-nav-links");
	toggle.addEventListener("click", () => {
		const open = links.classList.toggle("is-open");
		toggle.setAttribute("aria-expanded", String(open));
	});

	// What Cypress does: the Cypress mark in the chat, and, as each card comes into view, its screen
	// rises in, the chart draws from the left and the reply is typed out. With reduced motion (or no
	// IntersectionObserver) everything simply shows.
	var mark = logo_default.slice(logo_default.lastIndexOf("<path"), logo_default.lastIndexOf("</svg>"));
	document.querySelectorAll(".feat-mark").forEach((el) => {
		el.innerHTML = `<svg viewBox="0 0 290 277" fill="currentColor">${mark}</svg>`;
	});
	function typeOut(field) {
		const node = field.firstChild;
		if (!node || node.nodeType !== Node.TEXT_NODE) return;
		const text = node.textContent;
		let i = 0;
		node.textContent = "";
		setTimeout(function step() {
			node.textContent = text.slice(0, ++i);
			if (i < text.length) setTimeout(step, 40 + Math.random() * 50);
		}, 1100);
	}
	// The chart card's notifications, like sales landing on a phone: a new one drops in at the top
	// every couple of seconds, the rest slide down, and anything past the third fades out. On a
	// loop. Amounts are illustrative.
	var notes = [
		["Walmart dispute paid", "+$3,240"],
		["Kroger dispute paid", "+$1,860"],
		["Moved to treasury", "$5,100"],
		["Target dispute paid", "+$920"],
		["Albertsons dispute paid", "+$2,415"],
		["Treasury yield this month", "+$612"]
	];
	function startNotes(box) {
		let n = 0;
		box.textContent = "";
		const push = () => {
			const [what, amount] = notes[n++ % notes.length];
			const note = document.createElement("div");
			note.className = "feat-note is-new";
			note.innerHTML = `<div class="feat-note-clip"><div class="feat-note-box">${what}<span>${amount}</span></div></div>`;
			box.prepend(note);
			note.getBoundingClientRect();
			note.classList.remove("is-new");
			const live = box.querySelectorAll(".feat-note:not(.is-gone)");
			live.forEach((old, i) => {
				if (i < 3) return;
				old.classList.add("is-gone");
				setTimeout(() => old.remove(), 600);
			});
		};
		push();
		setInterval(push, 2000);
	}
	// The chart lines: a trend from one end to the other with a fixed zigzag, like a market. They
	// stay still; only the squares at their ends and the tags bob (style2.css).
	function drawChart(plot) {
		const lineA = plot.querySelector(".feat-line-a");
		const area = plot.querySelector(".feat-area");
		const lineB = plot.querySelector(".feat-line-b");
		if (!lineA || !lineB) return;
		// The zigzag fades to nothing at the ends (sin), so each line still meets its square.
		const path = (x0, x1, y0, y1, curve, steps, jag) => Array.from({ length: steps + 1 }, (_, i) => {
			const u = i / steps;
			const y = y0 + (y1 - y0) * Math.pow(u, curve) + Math.sin(Math.PI * u) * (i % 2 ? 1 : -1) * jag * (0.35 + ((i * 37) % 11) / 11);
			return `${i ? "L" : "M"}${(x0 + (x1 - x0) * u).toFixed(1)} ${y.toFixed(1)}`;
		}).join("");
		const d = path(0, 480, 196, 24, 1.2, 24, 9);
		lineA.setAttribute("d", d);
		if (area) area.setAttribute("d", `${d}V200H0Z`);
		lineB.setAttribute("d", path(90, 540, 200, 136, 1.1, 22, 4));
	}
	document.querySelectorAll(".feat-plot").forEach(drawChart);
	// One system for the cash you're owed (copied from index.html): the wireframe objects play their
	// part when the pointer is on them, and the agreement in Match can be dragged onto the deduction.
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
	startWireObjects(document.querySelectorAll(".sol-art"));
	var feats = document.querySelector(".feats");
	if (feats && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
		feats.classList.add("is-armed");
		var seen = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				seen.unobserve(entry.target);
				entry.target.classList.add("is-in");
				const field = entry.target.querySelector(".feat-field");
				if (field) typeOut(field);
				const stack = entry.target.querySelector(".feat-notes");
				if (stack) setTimeout(() => startNotes(stack), 900);
			}
		}, { threshold: 0.3 });
		feats.querySelectorAll(".feat").forEach((card) => seen.observe(card));
	}
})();
