(function() {
	// Index 3's behaviour. On narrow screens the sidebar is a bar, and Menu opens the links.
	const toggle = document.querySelector(".side-toggle");
	const nav = document.querySelector(".side-nav");
	if (toggle && nav) toggle.addEventListener("click", () => {
		const open = nav.classList.toggle("is-open");
		toggle.setAttribute("aria-expanded", String(open));
	});

	// The sidebar's line: it runs down beside the pages, 16px to their left, and jogs out on a
	// rounded 45° bend to run beside this page's sections, then back. The section whose top has
	// passed a line a third of the way down the window is the current one (its name turns ink),
	// and the bar on the line slides from it towards the next as the page scrolls on. It follows
	// the scroll, so nothing animates on its own.
	const map = document.querySelector(".side-map");
	if (map) {
		const svg = map.querySelector(".side-line");
		const path = svg.querySelector(".side-line-path");
		const mark = svg.querySelector(".side-mark");
		const pages = [...map.querySelectorAll(".side-pages > li")];
		const links = [...map.querySelectorAll(".side-sections a")];
		const targets = links.map((link) => document.querySelector(link.hash));
		const X0 = 8; // the line beside the pages, in the svg (24px left of the list)
		const X1 = 26; // the line beside the sections
		const R = 5; // the bends' radius
		const D = R * Math.SQRT1_2;
		let rows = [];
		// Where the links sit, relative to the list; redrawn when the layout changes.
		const measure = () => {
			const top = map.getBoundingClientRect().top;
			const box = (el) => {
				const r = el.getBoundingClientRect();
				return { top: r.top - top, bottom: r.bottom - top };
			};
			rows = links.map((link) => box(link.parentElement));
			const end = box(pages[pages.length - 1]).bottom;
			const out = rows[0].top + 2; // the jog out ends just inside the first section…
			const back = rows[rows.length - 1].bottom - 2; // …and the jog back starts just inside the last
			const jog = X1 - X0;
			const d = [
				`M${X0} 0`,
				`V${out - jog - R}`,
				`Q${X0} ${out - jog} ${X0 + D} ${out - jog + D}`,
				`L${X1 - D} ${out - D}`,
				`Q${X1} ${out} ${X1} ${out + R}`,
				`V${back - R}`,
				`Q${X1} ${back} ${X1 - D} ${back + D}`,
				`L${X0 + D} ${back + jog - D}`,
				`Q${X0} ${back + jog} ${X0} ${back + jog + R}`,
				`V${end}`,
			];
			path.setAttribute("d", d.join(""));
			mark.setAttribute("x", String(X1 - 1.5));
		};
		let pending = false;
		const update = () => {
			pending = false;
			if (!rows.length || !rows[0].bottom) measure();
			const line = window.innerHeight / 3;
			const tops = targets.map((target) => (target ? target.getBoundingClientRect().top : Infinity));
			let current = 0;
			tops.forEach((top, i) => {
				if (top <= line) current = i;
			});
			const next = tops[current + 1] ?? document.documentElement.scrollHeight - window.scrollY;
			const through = Math.min(1, Math.max(0, (line - tops[current]) / Math.max(1, next - tops[current])));
			const row = rows[current];
			const after = rows[current + 1] || row;
			mark.setAttribute("y", (row.top + (after.top - row.top) * through).toFixed(1));
			mark.setAttribute("height", String(row.bottom - row.top));
			links.forEach((other, i) => {
				if (i === current) other.setAttribute("aria-current", "location");
				else other.removeAttribute("aria-current");
			});
		};
		const schedule = () => {
			if (!pending) {
				pending = true;
				requestAnimationFrame(update);
			}
		};
		window.addEventListener("scroll", schedule, { passive: true });
		new ResizeObserver(() => {
			measure();
			schedule();
		}).observe(map);
		measure();
		update();
	}

	// The fixed-size drawings ([data-fit]) scale down to the width they have; without this they
	// stay at full size, cropped.
	const fits = document.querySelectorAll("[data-fit]");
	if (fits.length && "ResizeObserver" in window) {
		const observer = new ResizeObserver((entries) => {
			for (const entry of entries) {
				const width = Number(entry.target.dataset.fit);
				entry.target.style.setProperty("--fit", String(Math.min(1, entry.contentRect.width / width)));
			}
		});
		fits.forEach((fit) => observer.observe(fit));
	}

	// The problem's honeycomb grows the first time it comes into view: each prism rises out of the
	// floor from the shortest to the tallest, its shadow stretching out with it, while its label
	// rides on top and counts up from $0. Each prism slides up inside a clip of its own outline
	// (index3.html), so nothing shows below the floor. Without the script or with reduced motion
	// it stands finished.
	const plates = document.querySelector(".plates");
	if (plates && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
		const ORDER = ["se", "sw", "e", "w", "nw", "c", "ne"];
		const GROW = 1300;
		const STAGGER = 130;
		const ease = (t) => 1 - Math.pow(1 - t, 3);
		const points = (text) => text.trim().split(/\s+/).map((pair) => pair.split(",").map(Number));
		const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
		const hull = (list) => {
			const sorted = [...list].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
			const half = (pts) => {
				const out = [];
				for (const p of pts) {
					while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
					out.push(p);
				}
				out.pop();
				return out;
			};
			return [...half(sorted), ...half(sorted.reverse())];
		};
		const cells = ORDER.map((key) => {
			const rise = plates.querySelector(`.pl-rise[data-cell="${key}"]`);
			const shadow = plates.querySelector(`.pl-shadow[data-cell="${key}"]`);
			const label = plates.querySelector(`.pl-label[data-cell="${key}"]`);
			if (!rise || !shadow || !label) return null;
			const amount = label.querySelector(".pl-amt");
			return {
				rise,
				shadow,
				label,
				amount,
				text: amount.textContent,
				value: Number(amount.textContent.replace(/[^0-9]/g, "")),
				height: Number(rise.dataset.h),
				base: points(shadow.dataset.base),
				fall: shadow.dataset.fall.split(",").map(Number),
			};
		}).filter(Boolean);
		const draw = (cell, t) => {
			const e = ease(t);
			const drop = ((1 - e) * cell.height).toFixed(2);
			cell.rise.setAttribute("transform", `translate(0 ${drop})`);
			cell.label.setAttribute("transform", `translate(0 ${drop})`);
			cell.label.style.opacity = String(Math.min(1, t * 2.5));
			const far = cell.base.map(([x, y]) => [x + cell.fall[0] * e, y + cell.fall[1] * e]);
			cell.shadow.setAttribute("points", hull([...cell.base, ...far]).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" "));
			cell.amount.textContent = t >= 1 ? cell.text : "$" + Math.round(cell.value * e).toLocaleString("en-US");
		};
		cells.forEach((cell) => draw(cell, 0));
		const grow = (start) => {
			let done = true;
			const now = performance.now();
			cells.forEach((cell, i) => {
				const t = Math.min(1, Math.max(0, (now - start - i * STAGGER) / GROW));
				if (t < 1) done = false;
				draw(cell, t);
			});
			if (!done) requestAnimationFrame(() => grow(start));
		};
		const seen = new IntersectionObserver((entries) => {
			if (!entries.some((entry) => entry.isIntersecting)) return;
			seen.disconnect();
			requestAnimationFrame((now) => grow(now));
		}, { threshold: 0.4 });
		seen.observe(plates);
	}

	// Solution A plays once, the first time it comes into view: Connect lays the disputes down,
	// Recover raises the panel and matches its lines, Approve files the dispute, and Earn lifts
	// the cash onto it, where it keeps bobbing. From Recover on, the disputes under it keep
	// running (below). With reduced motion it shows finished and nothing moves.
	const solA = document.querySelector(".sol-a");
	const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	if (solA && !calm && "IntersectionObserver" in window) {
		const all = (selector) => [...solA.querySelectorAll(selector)];

		// The disputes: one endless list, row k at k × ROW minus how far it has run. It slides
		// on without stopping, and a Filed dispute is paid (Filed turns into its cash) as it
		// passes FOCUS, in front of the panel. Rows come in at the bottom and leave at the top a
		// part at a time: the case first, then the retailer, the tag, the PO and the date. Only
		// the rows that can show are kept. The static rows in index3.html follow the same rules.
		const sheet = solA.querySelector(".sa-sheet");
		const CASES = [
			["Target · short ship", "$1,200"],
			["Walmart · promo", "$2,400"],
			["Kroger · pricing", "$860"],
			["UNFI · unsaleables", "$410"],
			["KeHE · pricing", "$1,150"],
			["Costco · short ship", "$3,240"],
		];
		const ROW = 52;
		const FOCUS = 400;
		const ABOVE = -52;
		const BELOW = 700;
		const SPEED = 28; // px a second: a new dispute every 1.9s
		const IN = [640, 560]; // rows fade in between these heights…
		const OUT = [160, 40]; // …and out between these
		const STAGGER = 22; // each part of a row a little after the one before
		const PARTS = 5;
		const mod = (n, m) => ((n % m) + m) % m;
		const po = (k) => "PO " + (41000 + mod(k * 3719, 9000));
		const opened = (k) => "Mar " + String(1 + mod(Math.floor(k * 1.5), 28)).padStart(2, "0");
		const kind = (k) => ["paid", "filed", "review", "paid", "filed"][mod(k, 5)];
		const clamp = (n) => Math.min(1, Math.max(0, n));
		const smooth = (t) => t * t * (3 - 2 * t);
		const live = new Map();
		let run = 0;
		const isPaid = (k) => kind(k) === "paid" || (kind(k) === "filed" && k * ROW - run <= FOCUS);
		const setStatus = (k, row) => {
			const status = kind(k);
			row.paid = isPaid(k);
			row.tag.className = "sa-tag" + (row.paid ? " sa-tag-hot" : status === "review" ? " sa-tag-review" : "");
			row.tag.textContent = row.paid ? "+" + CASES[mod(k, CASES.length)][1] : status === "review" ? "In review" : "Filed";
		};
		// How much of part i (0 case, 1 retailer, 2 tag, 3 PO, 4 date) shows at height y.
		const seen = (y, i) => {
			const lead = i * STAGGER;
			const enter = clamp((IN[0] - lead - y) / (IN[0] - IN[1]));
			const leave = clamp((y - OUT[1] + lead) / (OUT[0] - OUT[1]));
			return smooth(Math.min(enter, leave)).toFixed(3);
		};
		const place = () => {
			const first = Math.ceil((run + ABOVE) / ROW);
			const last = Math.floor((run + BELOW) / ROW);
			for (const [k, row] of live) if (k < first || k > last) {
				row.el.remove();
				live.delete(k);
			}
			for (let k = first; k <= last; k++) {
				let row = live.get(k);
				if (!row) {
					const el = document.createElement("div");
					el.className = "sa-row";
					el.style.top = "0";
					// Rows that join once the play-through has started show at once.
					if (solA.dataset.step) el.classList.add("is-in");
					const id = document.createElement("b");
					id.textContent = "#" + (2030 + k);
					const name = document.createElement("span");
					name.textContent = CASES[mod(k, CASES.length)][0];
					const order = document.createElement("span");
					order.textContent = po(k);
					const date = document.createElement("span");
					date.textContent = opened(k);
					const tag = document.createElement("span");
					el.append(id, name, tag, order, date);
					row = { el, tag };
					setStatus(k, row);
					live.set(k, row);
					sheet.append(el);
				}
				const y = k * ROW - run;
				row.el.style.transform = `translateY(${y.toFixed(1)}px)`;
				for (let i = 0; i < PARTS; i++) row.el.style.setProperty(`--seen-${i}`, seen(y, i));
				if (row.paid !== isPaid(k)) {
					setStatus(k, row);
					row.tag.classList.add("is-new");
				}
			}
		};
		sheet.replaceChildren();
		place();

		// The stream runs only while the section is in view, and eases up to speed when it
		// starts or comes back.
		let inView = false;
		let frame = 0;
		let last = 0;
		let started = 0;
		const tick = (now) => {
			const pace = smooth(clamp((now - started) / 1200));
			run += (SPEED * pace * Math.min(now - last, 100)) / 1000;
			last = now;
			place();
			frame = requestAnimationFrame(tick);
		};
		let flowing = false;
		const go = () => {
			if (!flowing || !inView || frame) return;
			frame = requestAnimationFrame((now) => {
				last = started = now;
				tick(now);
			});
		};
		new IntersectionObserver(([entry]) => {
			inView = entry.isIntersecting;
			if (inView) go();
			else {
				cancelAnimationFrame(frame);
				frame = 0;
			}
		}).observe(solA);
		const flow = () => {
			flowing = true;
			go();
		};

		const steps = all(".sa-steps li");
		const rows = all(".sa-row");
		const layers = all(".sa-layer");
		const lines = all(".sa-pr");
		const show = (el) => el.classList.add("is-in");
		const step = (n) => {
			solA.dataset.step = String(n);
			steps.forEach((li, i) => {
				li.classList.toggle("is-live", i === n - 1);
				if (i < n) show(li);
			});
		};
		const timeline = [
			[0, () => { step(1); all(".sol-copy h2, .sol-lede").forEach(show); }],
			...rows.map((row, i) => [150 + i * 55, () => show(row)]),
			[1300, () => { step(2); show(solA.querySelector(".sa-shadow")); flow(); }],
			...layers.map((layer, i) => [1300 + i * 90, () => show(layer)]),
			[2050, () => show(solA.querySelector(".sa-ph"))],
			[2300, () => show(lines[0])],
			[2650, () => lines[0].classList.add("is-matched")],
			[2700, () => show(lines[1])],
			[3050, () => lines[1].classList.add("is-matched")],
			[3600, () => { step(3); show(lines[2]); }],
			[3950, () => show(lines[3])],
			[4800, () => { step(4); show(solA.querySelector(".sa-cb-shadow")); show(solA.querySelector(".sa-cashbox")); }],
			[5600, () => all(".sa-cashbox, .sa-cb-shadow").forEach((el) => el.classList.add("is-bobbing"))],
		];
		const play = () => timeline.forEach(([at, run]) => setTimeout(run, at));

		solA.classList.add("is-armed");
		steps.forEach((li) => li.classList.remove("is-live"));
		const watcher = new IntersectionObserver((entries) => {
			if (!entries.some((entry) => entry.isIntersecting)) return;
			watcher.disconnect();
			play();
		}, { threshold: 0.35 });
		watcher.observe(solA);
	}
})();
