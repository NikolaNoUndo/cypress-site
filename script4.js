(function() {
	// Index 3's behaviour. On narrow screens the sidebar is a bar, and Menu opens the links.
	const toggle = document.querySelector(".side-toggle");
	const nav = document.querySelector(".side-nav");
	if (toggle && nav) toggle.addEventListener("click", () => {
		const open = nav.classList.toggle("is-open");
		toggle.setAttribute("aria-expanded", String(open));
	});

	// The sidebar's track: a straight hairline beside this page's sections, from the top of the
	// first to the foot of the last. The section whose top has passed a line a third of the way
	// down the window is the current one: its name turns ink, and the bar on the track sits beside
	// it, as tall as the name, gliding there when the section changes (style4.css).
	const map = document.querySelector(".side-map");
	if (map) {
		const svg = map.querySelector(".side-line");
		const path = svg.querySelector(".side-line-path");
		const mark = svg.querySelector(".side-mark");
		const links = [...map.querySelectorAll(".side-sections a")];
		const targets = links.map((link) => document.querySelector(link.hash));
		const X = 26; // the track, in the svg (2px right of the pages' edge, 17px left of the sections)
		let rows = [];
		// Where the links sit, relative to the list; redrawn when the layout changes.
		const measure = () => {
			const top = map.getBoundingClientRect().top;
			rows = links.map((link) => {
				const r = link.parentElement.getBoundingClientRect();
				return { top: r.top - top, bottom: r.bottom - top };
			});
			path.setAttribute("d", `M${X} ${rows[0].top}V${rows[rows.length - 1].bottom}`);
			mark.setAttribute("x", String(X - 1.5));
			mark.setAttribute("y", "0");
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
			// At the foot of the page the last section is current, even if it never reaches the line.
			if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = targets.length - 1;
			const row = rows[current];
			const inset = 5; // the bar spans the name's text, not its whole line
			mark.setAttribute("height", String(Math.max(0, row.bottom - row.top - 2 * inset)));
			mark.style.transform = `translateY(${(row.top + inset).toFixed(1)}px)`;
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

	// The drawings (.fx-panel) build in the first time each comes into view: the problem's layers
	// stack up and its figures count up from $0, the solution's columns fill in step by step,
	// and the treasury layer settles on its block (style4.css). Without the script or with
	// reduced motion they stand finished.
	const panels = document.querySelectorAll(".fx-panel");
	if (panels.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
		const ease = (t) => 1 - Math.pow(1 - t, 3);
		const count = (el) => {
			const to = Number(el.dataset.count);
			const text = el.textContent;
			const start = performance.now();
			const frame = (now) => {
				const t = Math.min(1, (now - start - 300) / 1400);
				el.textContent = t >= 1 ? text : "$" + Math.round(to * ease(Math.max(0, t))).toLocaleString("en-US");
				if (t < 1) requestAnimationFrame(frame);
			};
			el.textContent = "$0";
			requestAnimationFrame(frame);
		};
		const seen = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				seen.unobserve(entry.target);
				entry.target.classList.add("is-in");
				entry.target.querySelectorAll("[data-count]").forEach(count);
			}
		}, { threshold: 0.35 });
		panels.forEach((panel) => {
			panel.classList.add("is-armed");
			seen.observe(panel);
		});
	}
})();
