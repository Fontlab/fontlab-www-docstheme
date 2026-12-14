(() => {
	const e = {};
	let t = null;
	const o = (t, o) => {
			const r = e[o];
			if (r)
				try {
					r.init(t),
						t.hasAttribute(`data-${o}-initialized`) &&
							(t.dataset.basecoatComponent = o);
				} catch (e) {
					if (
						(console.error(`Failed to initialize ${o}:`, e),
						"function" == typeof t._destroy)
					)
						try {
							t._destroy();
						} catch (e) {
							console.error(
								`Failed to clean up ${o} after initialization error:`,
								e,
							);
						}
					delete t._destroy,
						t.removeAttribute(`data-${o}-initialized`),
						delete t.dataset.basecoatComponent;
				}
		},
		r = (e) => {
			if (!e || e.nodeType !== Node.ELEMENT_NODE) return;
			const t = e.dataset?.basecoatComponent;
			if ("function" == typeof e._destroy)
				try {
					e._destroy();
				} catch (e) {
					console.error("Failed to destroy Basecoat component:", e);
				}
			delete e._destroy,
				t && e.removeAttribute(`data-${t}-initialized`),
				delete e.dataset.basecoatComponent;
		},
		n = (e) => {
			e.nodeType === Node.ELEMENT_NODE &&
				(e.isConnected ||
					(e.dataset?.basecoatComponent && r(e),
					e.querySelectorAll("[data-basecoat-component]").forEach(r)));
		},
		a = (e, t, o = !1) => {
			const r = Array.from(document.querySelectorAll(t));
			return (
				o &&
					r.push(
						...document.querySelectorAll(`[data-basecoat-component="${e}"]`),
					),
				((e) => Array.from(new Set(e)))(r)
			);
		},
		c = (t = {}) => {
			const n = !0 === t.force;
			Object.entries(e).forEach(([e, { selector: t }]) => {
				a(e, t, n).forEach((a) => {
					const c = a.dataset?.basecoatComponent === e;
					n && r(a), (c || a.matches(t)) && o(a, e);
				});
			});
		},
		s = (t) => {
			t.nodeType === Node.ELEMENT_NODE &&
				Object.entries(e).forEach(([e, { selector: r }]) => {
					t.matches(r) && o(t, e),
						t.querySelectorAll(r).forEach((t) => o(t, e));
				});
		},
		d = () => {
			t ||
				((t = new MutationObserver((e) => {
					e.forEach((e) => {
						e.addedNodes.forEach(s), e.removedNodes.forEach(n);
					});
				})),
				t.observe(document.body, { childList: !0, subtree: !0 }));
		},
		i = (e) => {
			const t = "dark" === e;
			document.documentElement.classList.toggle("dark", t);
			try {
				localStorage.setItem("themeMode", t ? "dark" : "light");
			} catch (e) {}
			document.dispatchEvent(
				new CustomEvent("basecoat:themechange", {
					detail: { mode: t ? "dark" : "light" },
				}),
			);
		},
		l = () =>
			document.documentElement.classList.contains("dark") ? "dark" : "light";
	(window.basecoat = {
		register: (t, o, r) => {
			const n = "object" == typeof o ? o : { selector: o, init: r };
			e[t] = { selector: n.selector, init: n.init, refresh: n.refresh };
		},
		init: (t, n = {}) => {
			const c = e[t];
			if (!c)
				return void console.warn(`Component '${t}' not found in registry`);
			const s = !0 === n.force;
			a(t, c.selector, s).forEach((e) => {
				const n = e.dataset?.basecoatComponent === t;
				s && r(e), (n || e.matches(c.selector)) && o(e, t);
			});
		},
		initAll: (e = {}) => {
			c(e);
		},
		refresh: (t) => {
			if (!t) return;
			if ("function" == typeof t.refresh) return void t.refresh();
			const o = t.dataset?.basecoatComponent,
				r = o ? e[o] : null;
			r?.refresh && r.refresh(t);
		},
		start: d,
		stop: () => {
			t && (t.disconnect(), (t = null));
		},
		theme: {
			get: l,
			set: i,
			toggle: () => i("dark" === l() ? "light" : "dark"),
		},
	}),
		document.addEventListener("DOMContentLoaded", () => {
			c(), d();
		});
})();
// this_file: src/register.js
// Use Basecoat's public registration API to isolate component discovery.
(() => {
	const register = window.basecoat.register;
	window.basecoat.register = (name, selectorOrOptions, init) => {
		const options =
			typeof selectorOrOptions === "object"
				? selectorOrOptions
				: { selector: selectorOrOptions, init };
		register(name, {
			...options,
			selector: `.fltheme-components :is(${options.selector})`,
		});
	};
})();

(() => {
	const e = new WeakMap(),
		t = (e) => {
			const t = e.querySelector(":scope > summary");
			return (
				"true" === e.getAttribute("aria-disabled") ||
				"true" === e.dataset.disabled ||
				"true" === t?.getAttribute("aria-disabled")
			);
		},
		a = (e, t) => {
			!((e) => e.hasAttribute("data-multiple"))(e) &&
				t.open &&
				e.querySelectorAll(":scope > details[open]").forEach((e) => {
					e !== t && (e.open = !1);
				});
		},
		n = (n) => {
			if (n.dataset.accordionInitialized) return;
			const r = (e) => {
					const a = e.target.closest("summary"),
						r = a?.closest("details");
					r && r.parentElement === n && t(r) && e.preventDefault();
				},
				o = (e) => {
					if ("Enter" !== e.key && " " !== e.key) return;
					const a = e.target.closest("summary"),
						r = a?.closest("details");
					r && r.parentElement === n && t(r) && e.preventDefault();
				},
				i = (e) => {
					const r = e.target;
					r.parentElement === n && (t(r) ? (r.open = !1) : a(n, r));
				};
			n.addEventListener("click", r),
				n.addEventListener("keydown", o),
				n.addEventListener("toggle", i, !0),
				n.querySelectorAll(":scope > details[open]").forEach((e) => a(n, e)),
				e.set(n, { handleClick: r, handleToggle: i }),
				(n._destroy = () => {
					n.removeEventListener("click", r),
						n.removeEventListener("keydown", o),
						n.removeEventListener("toggle", i, !0),
						e.delete(n);
				}),
				(n.dataset.accordionInitialized = "true"),
				n.dispatchEvent(new CustomEvent("basecoat:initialized"));
		};
	window.basecoat &&
		window.basecoat.register(
			"accordion",
			".accordion:not([data-accordion-initialized])",
			n,
		);
})();
(() => {
	const e = new WeakMap(),
		t = (e) => {
			const t = e.querySelector(":scope > [data-popover]"),
				i =
					e.querySelector(
						':scope > input[role="combobox"], :scope > .input-group input[role="combobox"], :scope > .combobox-chips input[role="combobox"]',
					) || t?.querySelector('input[role="combobox"]'),
				o = e.querySelector(":scope > .combobox-chips"),
				n = e.querySelector(':scope > button[aria-haspopup="listbox"]'),
				l =
					n ||
					e.querySelector(
						':scope > .input-group button[aria-haspopup="listbox"]',
					),
				s = e.querySelector("[data-clear]"),
				r =
					n?.querySelector("[data-value]") ||
					(n?.matches("[data-value]") ? n : null),
				a = t ? t.querySelector('[role="listbox"]') : null;
			return {
				input: i,
				chips: o,
				trigger: l,
				clearButton: s,
				valueTarget: r,
				popover: t,
				listbox: a,
				hiddenInput: e.querySelector(':scope > input[type="hidden"]'),
			};
		},
		i = (e) => e.dataset.value ?? e.textContent.trim(),
		o = (e) => e.dataset.label || e.textContent.trim(),
		n = (e) => ({ value: i(e), label: o(e) }),
		l = (e) => {
			if (e && "object" == typeof e) {
				const t = null == e.value ? "" : String(e.value);
				return t ? { value: t, label: String(e.label ?? e.value) } : null;
			}
			const t = null == e ? "" : String(e);
			return t ? { value: t, label: t } : null;
		},
		s = (e) => Array.from(e.selected.values()),
		r = (e) => (e.isMultiple ? s(e).map((e) => e.value) : s(e)[0]?.value || ""),
		a = (e) => (e.isMultiple ? s(e) : s(e)[0] || null),
		u = (e, t) => {
			if (
				(e.activeIndex > -1 &&
					e.options[e.activeIndex] &&
					e.options[e.activeIndex].classList.remove("active"),
				(e.activeIndex = t),
				e.activeIndex > -1)
			) {
				const t = e.options[e.activeIndex];
				t.classList.add("active"),
					t.id ||
						(t.id = `${e.listbox.id || e.root.id || "combobox"}-option-${e.activeIndex}`),
					e.input.setAttribute("aria-activedescendant", t.id);
			} else e.input.removeAttribute("aria-activedescendant");
		},
		c = (e) => {
			e.popover.dataset.empty = String(0 === e.visibleOptions.length);
		},
		p = (e, { preserveActive: t = !1, search: i } = {}) => {
			const o = e.activeIndex > -1 ? e.options[e.activeIndex] : null;
			if (((e.visibleOptions = []), e.manualFilter))
				return (
					(e.visibleOptions = e.options.filter(
						(e) => "true" !== e.getAttribute("aria-hidden"),
					)),
					t && o && e.visibleOptions.includes(o)
						? u(e, e.options.indexOf(o))
						: u(
								e,
								e.autoHighlight && e.visibleOptions.length > 0
									? e.options.indexOf(e.visibleOptions[0])
									: -1,
							),
					void c(e)
				);
			const n = (i ?? e.input.value).trim().toLowerCase();
			e.allOptions.forEach((t) => {
				if (t.hasAttribute("data-force"))
					return (
						t.setAttribute("aria-hidden", "false"),
						void (e.options.includes(t) && e.visibleOptions.push(t))
					);
				const i = (t.dataset.filter || t.dataset.label || t.textContent)
						.trim()
						.toLowerCase(),
					o = (t.dataset.keywords || "")
						.toLowerCase()
						.split(/[\s,]+/)
						.filter(Boolean),
					l = !n || i.includes(n) || o.some((e) => e.includes(n));
				t.setAttribute("aria-hidden", String(!l)),
					l && e.options.includes(t) && e.visibleOptions.push(t);
			}),
				t && o && e.visibleOptions.includes(o)
					? u(e, e.options.indexOf(o))
					: u(
							e,
							e.autoHighlight && e.visibleOptions.length > 0
								? e.options.indexOf(e.visibleOptions[0])
								: -1,
						),
				c(e);
		},
		d = (e) => {
			if (!e.valueTarget) return;
			const t = s(e);
			e.valueTarget.textContent = e.isMultiple
				? t.map((e) => e.label).join(", ")
				: t[0]?.label || e.valueTarget.dataset.placeholder || "";
		},
		v = (e) => {
			e.clearButton &&
				(e.clearButton.hidden = 0 === s(e).length && "" === e.input.value);
		},
		b = (e) => {
			e.options.forEach((t) => {
				e.selected.has(i(t))
					? t.setAttribute("aria-selected", "true")
					: t.removeAttribute("aria-selected");
			});
		},
		f = (t, i, o = !0) => {
			const n = e.get(t),
				u = (Array.isArray(i) ? i : [i]).map(l).filter(Boolean);
			n.selected.clear(),
				n.isMultiple
					? (u.forEach((e) => n.selected.set(e.value, e)), (n.input.value = ""))
					: u[0]
						? (n.selected.set(u[0].value, u[0]),
							(n.input.value = n.valueTarget ? "" : u[0].label))
						: (n.input.value = ""),
				(n.hiddenInput.value = ((e) => {
					const t = s(e);
					if ("object" === e.format)
						return JSON.stringify(e.isMultiple ? t : t[0] || null);
					const i = t.map((e) => e.value);
					return e.isMultiple ? JSON.stringify(i) : i[0] || "";
				})(n)),
				b(n),
				n.isMultiple &&
					(((t) => {
						const i = e.get(t);
						i.chips &&
							(i.chips
								.querySelectorAll(".combobox-chip")
								.forEach((e) => e.remove()),
							s(i).forEach((e) => {
								const o = document.createElement("span");
								(o.className = "combobox-chip"), (o.dataset.value = e.value);
								const n = document.createElement("span");
								n.textContent = e.label;
								const l = document.createElement("button");
								(l.type = "button"),
									(l.className = "combobox-chip-remove btn"),
									(l.dataset.variant = "ghost"),
									(l.dataset.size = "icon-xs"),
									l.setAttribute("aria-label", `Remove ${e.label}`),
									(l.innerHTML =
										'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>'),
									l.addEventListener("click", (o) => {
										o.stopPropagation(), t.deselect(e.value), i.input.focus();
									}),
									o.appendChild(n),
									o.appendChild(l),
									i.chips.insertBefore(o, i.input);
							}));
					})(t),
					p(n, { preserveActive: !0 })),
				d(n),
				v(n),
				o &&
					t.dispatchEvent(
						new CustomEvent("change", {
							detail: { value: r(n), selected: a(n) },
							bubbles: !0,
						}),
					);
		},
		g = (e) => {
			const { root: t } = e;
			if ("false" === e.popover.getAttribute("aria-hidden")) return;
			document.dispatchEvent(
				new CustomEvent("basecoat:popover", { detail: { source: t } }),
			),
				t.refresh();
			const i = s(e)[0];
			e.valueTarget && (e.input.value = "");
			const o = !e.isMultiple && i && e.input.value === i.label ? "" : void 0;
			p(e, { search: o }),
				e.popover.setAttribute("aria-hidden", "false"),
				e.input.setAttribute("aria-expanded", "true"),
				e.trigger?.setAttribute("aria-expanded", "true"),
				e.trigger && e.input.focus();
		},
		m = (o) => {
			const s = e.get(o);
			if (!s) return;
			let r = t(o);
			if (!(r.input && r.popover && r.listbox && r.hiddenInput)) {
				const e = [];
				return (
					r.input || e.push("input"),
					r.popover || e.push("popover"),
					r.listbox || e.push("listbox"),
					r.hiddenInput || e.push("hidden input"),
					void console.error(
						`Combobox refresh failed. Missing element(s): ${e.join(", ")}`,
						o,
					)
				);
			}
			r = ((e, i) => {
				if (
					"true" !== i.listbox?.getAttribute("aria-multiselectable") ||
					i.chips ||
					!i.input
				)
					return i;
				if (i.input.parentElement !== e) return i;
				const o = document.createElement("div");
				return (
					(o.className = "combobox-chips"),
					e.insertBefore(o, i.input),
					o.appendChild(i.input),
					t(e)
				);
			})(o, r);
			const a = r.hiddenInput.value,
				u = r.input.value;
			Object.assign(
				s,
				r,
				((e) => {
					const t = Array.from(e.querySelectorAll('[role="option"]'));
					return {
						allOptions: t,
						options: t.filter(
							(e) => !((e) => "true" === e.getAttribute("aria-disabled"))(e),
						),
					};
				})(r.listbox),
			),
				(s.isMultiple =
					"true" === s.listbox.getAttribute("aria-multiselectable")),
				(s.closeOnSelect = "true" === o.dataset.closeOnSelect),
				(s.autoHighlight = "true" === o.dataset.autoHighlight),
				(s.manualFilter = "manual" === o.dataset.filter),
				(s.format = ((e) =>
					"object" === e.dataset.format ? "object" : "value")(o));
			const c = ((e, t, o) => {
				if (o.isMultiple) {
					let t = [];
					try {
						t = JSON.parse(e || "[]");
					} catch (e) {
						t = [];
					}
					return Array.isArray(t)
						? t
								.map((e) => {
									const t = l(
										"object" === o.format
											? e
											: {
													value: e,
													label: o.selected.get(String(e))?.label ?? e,
												},
									);
									if (!t) return null;
									const s = o.options.find((e) => i(e) === t.value);
									return s ? n(s) : t;
								})
								.filter(Boolean)
						: [];
				}
				if ("object" === o.format)
					try {
						const t = l(JSON.parse(e || "null"));
						if (!t) return [];
						const s = o.options.find((e) => i(e) === t.value);
						return [s ? n(s) : t];
					} catch (e) {
						return [];
					}
				const s = e || "";
				if (!s) return [];
				const r = o.options.find((e) => i(e) === s);
				return [
					r ? n(r) : { value: s, label: o.selected.get(s)?.label || t || s },
				];
			})(a, u, s);
			if (c.length > 0) f(o, c, !1);
			else {
				const e = s.options
					.filter((e) => "true" === e.getAttribute("aria-selected"))
					.map(n);
				e.length > 0
					? f(o, s.isMultiple ? e : e[0], !1)
					: s.isMultiple
						? f(o, [], !1)
						: ((s.input.value = u),
							s.selected.clear(),
							(s.hiddenInput.value = ""),
							b(s),
							p(s, { preserveActive: !0 }));
			}
			d(s), v(s);
		},
		h = (e, t) => {
			if (t && "object" == typeof t) {
				const o = l(t);
				if (!o) return null;
				const s = e.options.find((e) => i(e) === o.value);
				return s ? n(s) : o;
			}
			const o = e.options.find((e) => i(e) === t);
			if (o) return n(o);
			return e.selected.get(String(t)) || null;
		},
		x = (t) => {
			const i = e.get(t);
			f(t, [], !0),
				(i.input.value = ""),
				p(i),
				v(i),
				"false" === i.popover.getAttribute("aria-hidden") && i.input.focus();
		},
		A = (t) => {
			if (t.dataset.comboboxInitialized) return;
			const o = {
				root: t,
				activeIndex: -1,
				allOptions: [],
				options: [],
				visibleOptions: [],
				selected: new Map(),
				format: "value",
				manualFilter: !1,
				skipOpenOnFocus: !1,
			};
			if (
				(e.set(t, o),
				(t.refresh = () => m(t)),
				m(t),
				!(o.input && o.popover && o.listbox && o.hiddenInput))
			)
				return (e.delete(t), void delete t.refresh);
			(t.close = (e = !1) =>
				((e, t = !1) => {
					"true" !== e.popover.getAttribute("aria-hidden") &&
						(e.popover.setAttribute("aria-hidden", "true"),
						e.input.setAttribute("aria-expanded", "false"),
						e.trigger?.setAttribute("aria-expanded", "false"),
						u(e, -1),
						t &&
							((e.skipOpenOnFocus = !0),
							e.input.focus(),
							requestAnimationFrame(() => {
								e.skipOpenOnFocus = !1;
							})));
				})(o, e)),
				(t.select = (i) =>
					((t, i) => {
						const o = e.get(t),
							n = h(o, i);
						n &&
							(o.isMultiple
								? (f(t, [...s(o).filter((e) => e.value !== n.value), n]),
									o.closeOnSelect && t.close(!0))
								: (f(t, n), t.close(!o.trigger), o.trigger?.focus()));
					})(t, i)),
				(t.selectByValue = t.select),
				(t.setValue = (e) => {
					const i = (
						o.isMultiple ? (Array.isArray(e) ? e : null == e ? [] : [e]) : [e]
					)
						.map((e) => h(o, e) || l(e))
						.filter(Boolean);
					f(t, o.isMultiple ? i : i[0]);
				}),
				o.isMultiple &&
					((t.deselect = (i) =>
						((t, i) => {
							const o = e.get(t);
							if (!o.isMultiple) return;
							const n = String(i);
							o.selected.has(n) &&
								f(
									t,
									s(o).filter((e) => e.value !== n),
								);
						})(t, i)),
					(t.toggle = (e) => {
						const i = h(o, e);
						i && (o.selected.has(i.value) ? t.deselect(i.value) : t.select(i));
					}),
					(t.selectAll = () => f(t, o.options.map(n))),
					(t.selectNone = () => f(t, [])));
			const c = () => {
					o.skipOpenOnFocus || g(o);
				},
				A = () => g(o),
				y = () => {
					g(o),
						p(o),
						o.isMultiple ||
							((o.hiddenInput.value = ""),
							o.selected.clear(),
							b(o),
							d(o),
							v(o));
				},
				O = () => {
					"false" === o.popover.getAttribute("aria-hidden")
						? t.close(!1)
						: g(o);
				},
				E = (e) => {
					e.preventDefault(), e.stopPropagation(), x(t);
				},
				k = (o) =>
					((t, o) => {
						const n = e.get(o);
						if (
							![
								"ArrowDown",
								"ArrowUp",
								"Enter",
								"Home",
								"End",
								"Escape",
								"Backspace",
							].includes(t.key)
						)
							return;
						const l = "false" === n.popover.getAttribute("aria-hidden");
						if ("Backspace" === t.key && n.isMultiple && "" === n.input.value) {
							const e = s(n),
								t = e[e.length - 1];
							return void (t && o.deselect(t.value));
						}
						if ("Escape" === t.key) return void o.close(!0);
						if (
							(!l &&
								["ArrowDown", "ArrowUp", "Home", "End"].includes(t.key) &&
								(t.preventDefault(), g(n)),
							"true" === n.popover.getAttribute("aria-hidden"))
						)
							return;
						if ("Enter" === t.key) {
							if (n.activeIndex > -1) {
								t.preventDefault();
								const e = n.options[n.activeIndex];
								n.isMultiple ? o.toggle(i(e)) : o.select(i(e));
							}
							return;
						}
						if (
							!["ArrowDown", "ArrowUp", "Home", "End"].includes(t.key) ||
							0 === n.visibleOptions.length
						)
							return;
						t.preventDefault();
						const r =
							n.activeIndex > -1
								? n.visibleOptions.indexOf(n.options[n.activeIndex])
								: -1;
						let a = r;
						"ArrowDown" === t.key &&
							(a = Math.min(r + 1, n.visibleOptions.length - 1)),
							"ArrowUp" === t.key && (a = r <= 0 ? 0 : r - 1),
							"Home" === t.key && (a = 0),
							"End" === t.key && (a = n.visibleOptions.length - 1);
						const c = n.visibleOptions[a];
						u(n, n.options.indexOf(c)),
							((e, t) => {
								const i = t.getBoundingClientRect(),
									o = e.listbox.getBoundingClientRect();
								i.top < o.top
									? (e.listbox.scrollTop -= o.top - i.top)
									: i.bottom > o.bottom &&
										(e.listbox.scrollTop += i.bottom - o.bottom);
							})(n, c);
					})(o, t),
				w = (e) => {
					const t = e.target.closest('[role="option"]');
					t && o.visibleOptions.includes(t) && u(o, o.options.indexOf(t));
				},
				S = (e) => {
					const n = e.target.closest('[role="option"]');
					n &&
						o.options.includes(n) &&
						(o.isMultiple ? t.toggle(i(n)) : t.select(i(n)),
						o.isMultiple && !o.closeOnSelect && o.input.focus());
				},
				M = (e) => {
					t.contains(e.target) || t.close(!1);
				},
				L = (e) => {
					e.detail.source !== t && t.close(!1);
				};
			o.input.addEventListener("focus", c),
				o.input.addEventListener("click", A),
				o.input.addEventListener("input", y),
				o.input.addEventListener("keydown", k),
				o.trigger?.addEventListener("click", O),
				o.clearButton?.addEventListener("click", E),
				o.listbox.addEventListener("mousemove", w),
				o.listbox.addEventListener("click", S),
				document.addEventListener("click", M),
				document.addEventListener("basecoat:popover", L),
				(t._destroy = () => {
					o.input.removeEventListener("focus", c),
						o.input.removeEventListener("click", A),
						o.input.removeEventListener("input", y),
						o.input.removeEventListener("keydown", k),
						o.trigger?.removeEventListener("click", O),
						o.clearButton?.removeEventListener("click", E),
						o.listbox.removeEventListener("mousemove", w),
						o.listbox.removeEventListener("click", S),
						document.removeEventListener("click", M),
						document.removeEventListener("basecoat:popover", L),
						o.chips
							?.querySelectorAll(".combobox-chip")
							.forEach((e) => e.remove()),
						e.delete(t),
						delete t.refresh,
						delete t.close,
						delete t.select,
						delete t.selectByValue,
						delete t.setValue,
						delete t.clear,
						delete t.deselect,
						delete t.toggle,
						delete t.selectAll,
						delete t.selectNone;
				}),
				o.popover.setAttribute("aria-hidden", "true"),
				o.input.setAttribute("aria-expanded", "false"),
				o.trigger?.setAttribute("aria-expanded", "false"),
				(t.clear = () => x(t)),
				Object.defineProperty(t, "value", {
					configurable: !0,
					get: () => r(o),
					set: (e) => t.setValue(e),
				}),
				Object.defineProperty(t, "selected", {
					configurable: !0,
					get: () => a(o),
				}),
				(t.dataset.comboboxInitialized = "true"),
				t.dispatchEvent(new CustomEvent("basecoat:initialized"));
		};
	window.basecoat &&
		window.basecoat.register("combobox", {
			selector: ".combobox:not([data-combobox-initialized])",
			init: A,
			refresh: m,
		});
})();
(() => {
	const e = new WeakMap(),
		t = (e) => ({
			input: e.querySelector("header input"),
			menu: e.querySelector('[role="menu"]'),
		}),
		i = (e, t) => {
			const i = t.getBoundingClientRect(),
				n = e.menu.getBoundingClientRect();
			i.top < n.top
				? (e.menu.scrollTop -= n.top - i.top)
				: i.bottom > n.bottom && (e.menu.scrollTop += i.bottom - n.bottom);
		},
		n = (e, t) => {
			if (
				(e.activeIndex > -1 &&
					e.items[e.activeIndex] &&
					e.items[e.activeIndex].classList.remove("active"),
				(e.activeIndex = t),
				e.activeIndex > -1)
			) {
				const t = e.items[e.activeIndex];
				t.classList.add("active"),
					t.id
						? e.input.setAttribute("aria-activedescendant", t.id)
						: e.input.removeAttribute("aria-activedescendant");
			} else e.input.removeAttribute("aria-activedescendant");
		},
		s = (e) => {
			if (e.manualFilter)
				return (
					n(e, -1),
					(e.visibleItems = e.items.filter(
						(e) => "true" !== e.getAttribute("aria-hidden"),
					)),
					void (
						e.visibleItems.length > 0 &&
						n(e, e.items.indexOf(e.visibleItems[0]))
					)
				);
			const t = e.input.value.trim().toLowerCase();
			n(e, -1),
				(e.visibleItems = []),
				e.allItems.forEach((i) => {
					if (i.hasAttribute("data-force"))
						return (
							i.setAttribute("aria-hidden", "false"),
							void (e.items.includes(i) && e.visibleItems.push(i))
						);
					const n = (i.dataset.filter || i.textContent).trim().toLowerCase(),
						s = (i.dataset.keywords || "")
							.toLowerCase()
							.split(/[\s,]+/)
							.filter(Boolean)
							.some((e) => e.includes(t)),
						r = n.includes(t) || s;
					i.setAttribute("aria-hidden", String(!r)),
						r && e.items.includes(i) && e.visibleItems.push(i);
				}),
				e.visibleItems.length > 0 &&
					(n(e, e.items.indexOf(e.visibleItems[0])), i(e, e.visibleItems[0]));
		},
		r = (i) => {
			const n = e.get(i);
			if (!n) return;
			const r = t(i);
			if (!r.input || !r.menu) {
				const e = [];
				return (
					r.input || e.push("input"),
					r.menu || e.push("menu"),
					void console.error(
						`Command component refresh failed. Missing element(s): ${e.join(", ")}`,
						i,
					)
				);
			}
			Object.assign(
				n,
				r,
				((e) => {
					const t = Array.from(e.querySelectorAll('[role="menuitem"]'));
					return {
						allItems: t,
						items: t.filter(
							(e) =>
								!((e) =>
									e.hasAttribute("disabled") ||
									"true" === e.getAttribute("aria-disabled") ||
									"true" === e.getAttribute("data-disabled"))(e),
						),
					};
				})(r.menu),
			),
				(n.manualFilter = "manual" === i.dataset.filter),
				s(n);
		},
		o = (o) => {
			if (o.dataset.commandInitialized) return;
			const a = {
				activeIndex: -1,
				allItems: [],
				items: [],
				visibleItems: [],
				manualFilter: !1,
			};
			e.set(o, a), (o.refresh = () => r(o));
			const m = t(o);
			if (!m.input || !m.menu) {
				const t = [];
				return (
					m.input || t.push("input"),
					m.menu || t.push("menu"),
					console.error(
						`Command component initialization failed. Missing element(s): ${t.join(", ")}`,
						o,
					),
					e.delete(o),
					void delete o.refresh
				);
			}
			Object.assign(a, m);
			const d = () => s(a),
				l = (e) =>
					((e, t) => {
						if (
							!["ArrowDown", "ArrowUp", "Enter", "Home", "End"].includes(e.key)
						)
							return;
						if ("Enter" === e.key)
							return (
								e.preventDefault(),
								void (t.activeIndex > -1 && t.items[t.activeIndex]?.click())
							);
						if (0 === t.visibleItems.length) return;
						e.preventDefault();
						const s =
							t.activeIndex > -1
								? t.visibleItems.indexOf(t.items[t.activeIndex])
								: -1;
						let r = s;
						if (
							("ArrowDown" === e.key &&
								s < t.visibleItems.length - 1 &&
								(r = s + 1),
							"ArrowUp" === e.key && (r = s > 0 ? s - 1 : 0),
							"Home" === e.key && (r = 0),
							"End" === e.key && (r = t.visibleItems.length - 1),
							r !== s)
						) {
							const e = t.visibleItems[r];
							n(t, t.items.indexOf(e)), i(t, e);
						}
					})(e, a),
				u = (e) => {
					const t = e.target.closest('[role="menuitem"]');
					if (t && a.visibleItems.includes(t)) {
						const e = a.items.indexOf(t);
						e !== a.activeIndex && n(a, e);
					}
				},
				c = (e) => {
					const t = e.target.closest('[role="menuitem"]');
					if (t && a.visibleItems.includes(t)) {
						const e = o.closest("dialog.command-dialog");
						e && !t.hasAttribute("data-keep-command-open") && e.close();
					}
				};
			a.input.addEventListener("input", d),
				a.input.addEventListener("keydown", l),
				a.menu.addEventListener("mousemove", u),
				a.menu.addEventListener("click", c),
				(o._destroy = () => {
					a.input.removeEventListener("input", d),
						a.input.removeEventListener("keydown", l),
						a.menu.removeEventListener("mousemove", u),
						a.menu.removeEventListener("click", c),
						e.delete(o),
						delete o.refresh;
				}),
				r(o),
				(o.dataset.commandInitialized = "true"),
				o.dispatchEvent(new CustomEvent("basecoat:initialized"));
		};
	window.basecoat &&
		window.basecoat.register("command", {
			selector: ".command:not([data-command-initialized])",
			init: o,
			refresh: r,
		});
})();
(() => {
	const e = (e) => {
			if (!e) return 0;
			const t = e.trim();
			return t.endsWith("ms")
				? parseFloat(t) || 0
				: t.endsWith("s")
					? 1e3 * (parseFloat(t) || 0)
					: parseFloat(t) || 0;
		},
		t = (t) => {
			if (t.dataset.drawerInitialized) return;
			const n = t.close.bind(t);
			let r = !1,
				i = null;
			const a = (e) => {
				window.clearTimeout(i),
					(i = null),
					t.removeAttribute("data-closing"),
					n(e);
			};
			t.close = (n = "") => {
				if (!t.open) return;
				if (t.dataset.closing) return;
				const r = ((t) => {
					if (!t) return 0;
					const n = getComputedStyle(t),
						r = n.transitionDuration.split(",").map(e),
						i = n.transitionDelay.split(",").map(e);
					return Math.max(0, ...r.map((e, t) => e + (i[t] || i[0] || 0)));
				})(t.firstElementChild);
				0 === r || window.matchMedia("(prefers-reduced-motion: reduce)").matches
					? a(n)
					: ((t.dataset.closing = "true"),
						(i = window.setTimeout(() => a(n), r + 50)));
			};
			const o = (e) => {
					e.preventDefault(), t.close();
				},
				s = (e) => {
					r = e.target === t;
				},
				d = (e) => {
					r && e.target === t && t.close(), (r = !1);
				};
			t.addEventListener("cancel", o),
				t.addEventListener("pointerdown", s),
				t.addEventListener("pointerup", d),
				(t._destroy = () => {
					window.clearTimeout(i),
						t.removeEventListener("cancel", o),
						t.removeEventListener("pointerdown", s),
						t.removeEventListener("pointerup", d),
						(t.close = n),
						delete t._destroy;
				}),
				(t.dataset.drawerInitialized = "true"),
				t.dispatchEvent(new CustomEvent("basecoat:initialized"));
		};
	window.basecoat &&
		window.basecoat.register(
			"drawer",
			".drawer:not([data-drawer-initialized])",
			t,
		);
})();
(() => {
	const e = new WeakMap(),
		t = (e) =>
			e.hasAttribute("disabled") || "true" === e.getAttribute("aria-disabled"),
		r = (e, t) => {
			if (
				(e.activeIndex > -1 &&
					e.items[e.activeIndex] &&
					e.items[e.activeIndex].classList.remove("active"),
				(e.activeIndex = t),
				e.activeIndex > -1 && e.items[e.activeIndex])
			) {
				const t = e.items[e.activeIndex];
				t.classList.add("active"),
					t.id && e.trigger.setAttribute("aria-activedescendant", t.id);
			} else e.trigger.removeAttribute("aria-activedescendant");
		},
		i = (i) => {
			const n = e.get(i);
			if (!n) return;
			const o = ((e) => {
				const t = e.querySelector(":scope > button"),
					r = e.querySelector(":scope > [data-popover]"),
					i = r ? r.querySelector('[role="menu"]') : null;
				return { trigger: t, popover: r, menu: i };
			})(i);
			if (!o.trigger || !o.popover || !o.menu) {
				const e = [];
				return (
					o.trigger || e.push("trigger"),
					o.popover || e.push("popover"),
					o.menu || e.push("menu"),
					void console.error(
						`Dropdown menu refresh failed. Missing element(s): ${e.join(", ")}`,
						i,
					)
				);
			}
			var a;
			Object.assign(n, o),
				(n.items =
					((a = n.menu),
					Array.from(a.querySelectorAll('[role^="menuitem"]')).filter(
						(e) => !t(e),
					))),
				n.activeIndex > -1 && !n.items[n.activeIndex] && r(n, -1);
		},
		n = (n) => {
			if (n.dataset.dropdownMenuInitialized) return;
			const o = { activeIndex: -1, items: [] };
			if (
				(e.set(n, o),
				(n.refresh = () => i(n)),
				i(n),
				!o.trigger || !o.popover || !o.menu)
			)
				return (e.delete(n), void delete n.refresh);
			(n.open = (e = !1) =>
				((e, t, i = !1) => {
					document.dispatchEvent(
						new CustomEvent("basecoat:popover", { detail: { source: e } }),
					),
						e.refresh(),
						t.trigger.setAttribute("aria-expanded", "true"),
						t.popover.setAttribute("aria-hidden", "false"),
						t.items.length > 0 &&
							i &&
							r(t, "last" === i ? t.items.length - 1 : 0);
				})(n, o, e)),
				(n.close = (e = !0) =>
					((e, t = !0) => {
						"false" !== e.trigger.getAttribute("aria-expanded") &&
							(e.trigger.setAttribute("aria-expanded", "false"),
							e.trigger.removeAttribute("aria-activedescendant"),
							e.popover.setAttribute("aria-hidden", "true"),
							t && e.trigger.focus(),
							r(e, -1));
					})(o, e)),
				(n.toggle = () =>
					"true" === o.trigger.getAttribute("aria-expanded")
						? n.close()
						: n.open(!1));
			const a = n.toggle,
				s = (e) => {
					const t = "true" === o.trigger.getAttribute("aria-expanded");
					if ("Escape" === e.key) return void (t && n.close());
					if (!t)
						return void (["Enter", " "].includes(e.key)
							? (e.preventDefault(), n.open(!1))
							: "ArrowDown" === e.key
								? (e.preventDefault(), n.open("first"))
								: "ArrowUp" === e.key && (e.preventDefault(), n.open("last")));
					if (0 === o.items.length) return;
					let i = o.activeIndex;
					if ("ArrowDown" === e.key)
						e.preventDefault(),
							(i =
								-1 === o.activeIndex
									? 0
									: Math.min(o.activeIndex + 1, o.items.length - 1));
					else if ("ArrowUp" === e.key)
						e.preventDefault(),
							(i =
								-1 === o.activeIndex
									? o.items.length - 1
									: Math.max(o.activeIndex - 1, 0));
					else if ("Home" === e.key) e.preventDefault(), (i = 0);
					else {
						if ("End" !== e.key)
							return ["Enter", " "].includes(e.key)
								? (e.preventDefault(),
									o.items[o.activeIndex]?.click(),
									void n.close())
								: void 0;
						e.preventDefault(), (i = o.items.length - 1);
					}
					i !== o.activeIndex && r(o, i);
				},
				d = (e) => {
					const i = e.target.closest('[role^="menuitem"]');
					if (i && !t(i) && o.items.includes(i)) {
						const e = o.items.indexOf(i);
						e !== o.activeIndex && r(o, e);
					}
				},
				c = () => r(o, -1),
				u = (e) => {
					const r = e.target.closest('[role^="menuitem"]');
					if (r && !t(r)) {
						if ("menuitemcheckbox" === r.getAttribute("role"))
							r.setAttribute(
								"aria-checked",
								"true" !== r.getAttribute("aria-checked"),
							);
						else if ("menuitemradio" === r.getAttribute("role")) {
							const e = r.closest('[role="group"], [role="menu"]');
							e?.querySelectorAll('[role="menuitemradio"]').forEach((e) => {
								t(e) ||
									e.setAttribute("aria-checked", e === r ? "true" : "false");
							});
						}
						n.close();
					}
				},
				l = (e) => {
					n.contains(e.target) || n.close(!1);
				},
				v = (e) => {
					e.detail.source !== n && n.close(!1);
				};
			o.trigger.addEventListener("click", a),
				n.addEventListener("keydown", s),
				o.menu.addEventListener("mousemove", d),
				o.menu.addEventListener("mouseleave", c),
				o.menu.addEventListener("click", u),
				document.addEventListener("click", l),
				document.addEventListener("basecoat:popover", v),
				(n._destroy = () => {
					o.trigger.removeEventListener("click", a),
						n.removeEventListener("keydown", s),
						o.menu.removeEventListener("mousemove", d),
						o.menu.removeEventListener("mouseleave", c),
						o.menu.removeEventListener("click", u),
						document.removeEventListener("click", l),
						document.removeEventListener("basecoat:popover", v),
						e.delete(n),
						delete n.refresh,
						delete n.open,
						delete n.close,
						delete n.toggle;
				}),
				o.trigger.setAttribute("aria-expanded", "false"),
				o.popover.setAttribute("aria-hidden", "true"),
				(n.dataset.dropdownMenuInitialized = "true"),
				n.dispatchEvent(new CustomEvent("basecoat:initialized"));
		};
	window.basecoat &&
		window.basecoat.register("dropdown-menu", {
			selector: ".dropdown-menu:not([data-dropdown-menu-initialized])",
			init: n,
			refresh: i,
		});
})();
(() => {
	const e = (e) => {
		if (e.dataset.popoverInitialized) return;
		const t = e.querySelector(":scope > button"),
			o = e.querySelector(":scope > [data-popover]");
		if (!t || !o) {
			const n = [];
			return (
				t || n.push("trigger"),
				o || n.push("content"),
				void console.error(
					`Popover initialisation failed. Missing element(s): ${n.join(", ")}`,
					e,
				)
			);
		}
		const n = (e = !0) => {
				"false" !== t.getAttribute("aria-expanded") &&
					(t.setAttribute("aria-expanded", "false"),
					o.setAttribute("aria-hidden", "true"),
					e && t.focus());
			},
			i = () => {
				"true" === t.getAttribute("aria-expanded")
					? n()
					: (() => {
							document.dispatchEvent(
								new CustomEvent("basecoat:popover", { detail: { source: e } }),
							);
							const n = o.querySelector("[autofocus]");
							n &&
								o.addEventListener(
									"transitionend",
									() => {
										n.focus();
									},
									{ once: !0 },
								),
								t.setAttribute("aria-expanded", "true"),
								o.setAttribute("aria-hidden", "false");
						})();
			},
			a = (e) => {
				"Escape" === e.key && n();
			},
			r = (t) => {
				e.contains(t.target) || n();
			},
			s = (t) => {
				t.detail.source !== e && n(!1);
			};
		t.addEventListener("click", i),
			e.addEventListener("keydown", a),
			document.addEventListener("click", r),
			document.addEventListener("basecoat:popover", s),
			(e._destroy = () => {
				t.removeEventListener("click", i),
					e.removeEventListener("keydown", a),
					document.removeEventListener("click", r),
					document.removeEventListener("basecoat:popover", s);
			}),
			(e.dataset.popoverInitialized = !0),
			e.dispatchEvent(new CustomEvent("basecoat:initialized"));
	};
	window.basecoat &&
		window.basecoat.register(
			"popover",
			".popover:not([data-popover-initialized])",
			e,
		);
})();
(() => {
	function e(e) {
		const t = parseFloat(e.min || "0"),
			a = parseFloat(e.max || "100"),
			n = parseFloat(e.value || "0"),
			i = a === t ? 0 : ((n - t) / (a - t)) * 100;
		e.style.setProperty("--slider-value", `${i}%`);
	}
	window.basecoat &&
		window.basecoat.register(
			"range",
			'input[type="range"]:not([data-range-initialized])',
			function (t) {
				if (t.dataset.rangeInitialized) return;
				e(t);
				const a = () => e(t);
				t.addEventListener("input", a),
					(t._destroy = () => {
						t.removeEventListener("input", a);
					}),
					(t.dataset.rangeInitialized = "true");
			},
		);
})();
(() => {
	const e = new WeakMap(),
		t = (e) => e.dataset.value ?? e.textContent.trim(),
		o = (e) => e.dataset.label || e.textContent.trim(),
		i = (e) => ({ value: t(e), label: o(e) }),
		s = (e, { isMultiple: t, format: o }) => {
			if (t)
				try {
					const t = JSON.parse(e || "[]");
					return Array.isArray(t)
						? t
								.map((e) =>
									"object" === o && e && "object" == typeof e ? e.value : e,
								)
								.filter((e) => null != e)
								.map(String)
						: [];
				} catch (e) {
					return [];
				}
			if ("object" === o)
				try {
					const t = JSON.parse(e || "null");
					return t && "object" == typeof t && null != t.value
						? String(t.value)
						: "";
				} catch (e) {
					return "";
				}
			return e || "";
		},
		l = (e, t) => {
			if ("object" === e.format)
				return JSON.stringify(e.isMultiple ? t : t[0] || null);
			const o = t.map((e) => e.value);
			return e.isMultiple ? JSON.stringify(o) : o[0] || "";
		},
		n = (e, t) => {
			const o = t.getBoundingClientRect(),
				i = e.listbox.getBoundingClientRect();
			o.top < i.top
				? (e.listbox.scrollTop -= i.top - o.top)
				: o.bottom > i.bottom && (e.listbox.scrollTop += o.bottom - i.bottom);
		},
		r = (e, t) => {
			if (
				(e.activeIndex > -1 &&
					e.options[e.activeIndex] &&
					e.options[e.activeIndex].classList.remove("active"),
				(e.activeIndex = t),
				e.activeIndex > -1)
			) {
				const t = e.options[e.activeIndex];
				t.classList.add("active"),
					t.id
						? e.trigger.setAttribute("aria-activedescendant", t.id)
						: e.trigger.removeAttribute("aria-activedescendant");
			} else e.trigger.removeAttribute("aria-activedescendant");
		},
		a = (t, o, s = !0) => {
			const n = e.get(t);
			let r, a;
			if (n.isMultiple) {
				const e = Array.isArray(o) ? o : [];
				n.selectedOptions.clear(), e.forEach((e) => n.selectedOptions.add(e));
				const t = n.options.filter((e) => n.selectedOptions.has(e));
				(a = t.map(i)),
					0 === t.length
						? ((n.selectedLabel.textContent = n.placeholder),
							n.selectedLabel.classList.add("text-muted-foreground"))
						: ((n.selectedLabel.textContent = a.map((e) => e.label).join(", ")),
							n.selectedLabel.classList.remove("text-muted-foreground")),
					(r = a.map((e) => e.value)),
					(n.input.value = l(n, a));
			} else {
				const e = o;
				e
					? (e.dataset.label
							? (n.selectedLabel.textContent = e.dataset.label)
							: (n.selectedLabel.innerHTML = e.innerHTML),
						n.selectedLabel.classList.remove("text-muted-foreground"),
						(a = i(e)),
						(r = a.value),
						(n.input.value = l(n, [a])))
					: (n.options.forEach((e) => e.removeAttribute("aria-selected")),
						((e) => {
							(e.selectedLabel.textContent = e.placeholder || ""),
								e.selectedLabel.classList.toggle(
									"text-muted-foreground",
									Boolean(e.placeholder),
								),
								(e.input.value = e.isMultiple ? l(e, []) : "");
						})(n),
						(a = null),
						(r = ""));
			}
			n.options.forEach((e) => {
				(n.isMultiple ? n.selectedOptions.has(e) : o && e === o)
					? e.setAttribute("aria-selected", "true")
					: e.removeAttribute("aria-selected");
			}),
				s &&
					t.dispatchEvent(
						new CustomEvent("change", {
							detail: { value: r, selected: a },
							bubbles: !0,
						}),
					);
		},
		c = (e, t = !0) => {
			"true" !== e.popover.getAttribute("aria-hidden") &&
				(t && e.trigger.focus(),
				e.popover.setAttribute("aria-hidden", "true"),
				e.trigger.setAttribute("aria-expanded", "false"),
				r(e, -1));
		},
		d = (o) => {
			const i = e.get(o);
			if (!i) return;
			const l = ((e) => {
				const t = e.querySelector(":scope > button"),
					o = t?.querySelector(":scope > span") || null,
					i = e.querySelector(":scope > [data-popover]"),
					s = i ? i.querySelector('[role="listbox"]') : null;
				return {
					trigger: t,
					selectedLabel: o,
					popover: i,
					listbox: s,
					input: e.querySelector(':scope > input[type="hidden"]'),
				};
			})(o);
			if (
				!(l.trigger && l.selectedLabel && l.popover && l.listbox && l.input)
			) {
				const e = [];
				return (
					l.trigger || e.push("trigger"),
					l.selectedLabel || e.push("selected label"),
					l.popover || e.push("popover"),
					l.listbox || e.push("listbox"),
					l.input || e.push("input"),
					void console.error(
						`Select component refresh failed. Missing element(s): ${e.join(", ")}`,
						o,
					)
				);
			}
			const n = l.input.value;
			if (
				(Object.assign(
					i,
					l,
					((e) => {
						const t = Array.from(e.querySelectorAll('[role="option"]'));
						return {
							allOptions: t,
							options: t.filter(
								(e) => !((e) => "true" === e.getAttribute("aria-disabled"))(e),
							),
						};
					})(l.listbox),
				),
				(i.visibleOptions = [...i.options]),
				(i.isMultiple =
					"true" === i.listbox.getAttribute("aria-multiselectable")),
				(i.format = ((e) =>
					"object" === e.dataset.format ? "object" : "value")(o)),
				(i.placeholder = o.dataset.placeholder || ""),
				(i.closeOnSelect = "true" === o.dataset.closeOnSelect),
				i.isMultiple)
			) {
				i.selectedOptions || (i.selectedOptions = new Set());
				const e = s(n, i),
					l = e.length
						? e.map((e) => i.options.find((o) => t(o) === e)).filter(Boolean)
						: i.options.filter(
								(e) => "true" === e.getAttribute("aria-selected"),
							);
				a(o, l, !1);
			} else {
				const e = s(n, i),
					l =
						"" === e && i.placeholder
							? null
							: i.options.find((o) => t(o) === e) ||
								i.options.find(
									(e) => "true" === e.getAttribute("aria-selected"),
								);
				i.options.forEach((e) => e.removeAttribute("aria-selected")),
					a(o, l || null, !1);
			}
			const c = i.listbox.querySelector(
				'[role="option"][aria-selected="true"]',
			);
			r(i, c ? i.options.indexOf(c) : -1);
		},
		p = (t, o) => {
			const i = e.get(t);
			i.selectedOptions.has(o)
				? i.selectedOptions.delete(o)
				: i.selectedOptions.add(o),
				a(
					t,
					i.options.filter((e) => i.selectedOptions.has(e)),
				);
		},
		u = (o) => {
			if (o.dataset.selectInitialized) return;
			const l = {
				activeIndex: -1,
				selectedOptions: null,
				options: [],
				allOptions: [],
				visibleOptions: [],
				format: "value",
			};
			if (
				(e.set(o, l),
				(o.refresh = () => d(o)),
				d(o),
				!(l.trigger && l.selectedLabel && l.popover && l.listbox && l.input))
			)
				return (e.delete(o), void delete o.refresh);
			(o.open = () => {
				document.dispatchEvent(
					new CustomEvent("basecoat:popover", { detail: { source: o } }),
				),
					o.refresh(),
					l.popover.setAttribute("aria-hidden", "false"),
					l.trigger.setAttribute("aria-expanded", "true");
				const e = l.listbox.querySelector(
					'[role="option"][aria-selected="true"]',
				);
				e && (r(l, l.options.indexOf(e)), n(l, e));
			}),
				(o.close = (e = !0) => c(l, e)),
				(o.togglePopover = () =>
					"true" === l.trigger.getAttribute("aria-expanded")
						? o.close()
						: o.open());
			const u = (i) =>
					((o, i) => {
						const s = e.get(i),
							l = "false" === s.popover.getAttribute("aria-hidden");
						if (
							![
								"ArrowDown",
								"ArrowUp",
								"Enter",
								"Home",
								"End",
								"Escape",
							].includes(o.key)
						)
							return;
						if (!l)
							return void (
								"Enter" !== o.key &&
								"Escape" !== o.key &&
								(o.preventDefault(), i.open())
							);
						if ((o.preventDefault(), "Escape" === o.key)) return void i.close();
						if ("Enter" === o.key) {
							if (s.activeIndex > -1) {
								const e = s.options[s.activeIndex];
								s.isMultiple
									? (p(i, e), s.closeOnSelect && i.close())
									: (s.placeholder && "" === t(e)
											? a(i, null)
											: i.value !== t(e) && a(i, e),
										i.close());
							}
							return;
						}
						if (0 === s.visibleOptions.length) return;
						const c =
							s.activeIndex > -1
								? s.visibleOptions.indexOf(s.options[s.activeIndex])
								: -1;
						let d = c;
						if (
							("ArrowDown" === o.key &&
								c < s.visibleOptions.length - 1 &&
								(d = c + 1),
							"ArrowUp" === o.key && (d = c > 0 ? c - 1 : 0),
							"Home" === o.key && (d = 0),
							"End" === o.key && (d = s.visibleOptions.length - 1),
							d !== c)
						) {
							const e = s.visibleOptions[d];
							r(s, s.options.indexOf(e)), n(s, e);
						}
					})(i, o),
				v = o.togglePopover,
				b = (e) => {
					const t = e.target.closest('[role="option"]');
					if (t && l.visibleOptions.includes(t)) {
						const e = l.options.indexOf(t);
						e !== l.activeIndex && r(l, e);
					}
				},
				f = () => {
					const e = l.listbox.querySelector(
						'[role="option"][aria-selected="true"]',
					);
					r(l, e ? l.options.indexOf(e) : -1);
				},
				g = (e) => {
					const i = e.target.closest('[role="option"]');
					if (!i) return;
					const s = l.options.find((e) => e === i);
					s &&
						(l.isMultiple
							? (p(o, s),
								l.closeOnSelect
									? o.close()
									: (r(l, l.options.indexOf(s)), l.trigger.focus()))
							: (l.placeholder && "" === t(s)
									? a(o, null)
									: o.value !== t(s) && a(o, s),
								o.close()));
				},
				m = (e) => {
					o.contains(e.target) || o.close(!1);
				},
				x = (e) => {
					e.detail.source !== o && o.close(!1);
				};
			l.trigger.addEventListener("keydown", u),
				l.trigger.addEventListener("click", v),
				l.listbox.addEventListener("mousemove", b),
				l.listbox.addEventListener("mouseleave", f),
				l.listbox.addEventListener("click", g),
				document.addEventListener("click", m),
				document.addEventListener("basecoat:popover", x),
				(o._destroy = () => {
					l.trigger.removeEventListener("keydown", u),
						l.trigger.removeEventListener("click", v),
						l.listbox.removeEventListener("mousemove", b),
						l.listbox.removeEventListener("mouseleave", f),
						l.listbox.removeEventListener("click", g),
						document.removeEventListener("click", m),
						document.removeEventListener("basecoat:popover", x),
						e.delete(o),
						delete o.refresh,
						delete o.open,
						delete o.close,
						delete o.togglePopover,
						delete o.select,
						delete o.selectByValue,
						delete o.deselect,
						delete o.toggle,
						delete o.selectAll,
						delete o.selectNone;
				}),
				Object.defineProperty(o, "value", {
					configurable: !0,
					get: () =>
						l.isMultiple
							? l.options.filter((e) => l.selectedOptions.has(e)).map(t)
							: s(l.input.value, l),
					set: (e) => {
						if (l.isMultiple) {
							const i = Array.isArray(e) ? e : null != e ? [e] : [];
							a(
								o,
								i.map((e) => l.options.find((o) => t(o) === e)).filter(Boolean),
							);
						} else {
							if (null == e || "" === e) return (a(o, null), void o.close());
							const i = l.options.find((o) => t(o) === e);
							i && (a(o, i), o.close());
						}
					},
				}),
				Object.defineProperty(o, "selected", {
					configurable: !0,
					get: () => {
						if (l.isMultiple)
							return l.options.filter((e) => l.selectedOptions.has(e)).map(i);
						const e = o.value,
							s = l.options.find((o) => t(o) === e);
						return s ? i(s) : null;
					},
				}),
				(o.select = (i) =>
					((o, i) => {
						const s = e.get(o);
						if (s.isMultiple) {
							const e = s.options.find(
								(e) => t(e) === i && !s.selectedOptions.has(e),
							);
							if (!e) return;
							s.selectedOptions.add(e),
								a(
									o,
									s.options.filter((e) => s.selectedOptions.has(e)),
								);
						} else {
							const e = s.options.find((e) => t(e) === i);
							if (!e) return;
							if (s.placeholder && "" === t(e)) return (a(o, null), void c(s));
							o.value !== i && a(o, e), c(s);
						}
					})(o, i)),
				(o.selectByValue = o.select),
				l.isMultiple &&
					((o.deselect = (i) =>
						((o, i) => {
							const s = e.get(o);
							if (!s.isMultiple) return;
							const l = s.options.find(
								(e) => t(e) === i && s.selectedOptions.has(e),
							);
							l &&
								(s.selectedOptions.delete(l),
								a(
									o,
									s.options.filter((e) => s.selectedOptions.has(e)),
								));
						})(o, i)),
					(o.toggle = (e) => {
						const i = l.options.find((o) => t(o) === e);
						i && p(o, i);
					}),
					(o.selectAll = () => a(o, l.options)),
					(o.selectNone = () => a(o, []))),
				l.popover.setAttribute("aria-hidden", "true"),
				l.trigger.setAttribute("aria-expanded", "false"),
				(o.dataset.selectInitialized = "true"),
				o.dispatchEvent(new CustomEvent("basecoat:initialized"));
		};
	window.basecoat &&
		window.basecoat.register("select", {
			selector: "div.select:not([data-select-initialized])",
			init: u,
			refresh: d,
		});
})();
(() => {
	const e = (e) => {
		if (e.dataset.sidebarInitialized && "function" == typeof e.toggle) return;
		const t = "false" !== e.dataset.initialOpen,
			i = "true" === e.dataset.initialMobileOpen,
			n = parseInt(e.dataset.breakpoint) || 768;
		let a = n > 0 ? (window.innerWidth >= n ? t : i) : t;
		const o = () => {
				e.setAttribute("aria-hidden", String(!a)),
					a ? e.removeAttribute("inert") : e.setAttribute("inert", "");
			},
			s = (e) => {
				(a = Boolean(e)), o();
			};
		(e.open = () => s(!0)), (e.close = () => s(!1)), (e.toggle = () => s(!a));
		const d = (t) => {
			const i = t.target,
				a = e.querySelector("nav");
			if (
				window.innerWidth < n &&
				i.closest("a, button") &&
				!i.closest("[data-keep-mobile-sidebar-open]")
			)
				return (
					document.activeElement && document.activeElement.blur(),
					void e.close()
				);
			(i === e || (a && !a.contains(i))) &&
				(document.activeElement && document.activeElement.blur(), e.close());
		};
		e.addEventListener("click", d),
			(e._destroy = () => {
				e.removeEventListener("click", d),
					delete e.open,
					delete e.close,
					delete e.toggle;
			}),
			o(),
			(e.dataset.sidebarInitialized = "true"),
			e.dispatchEvent(new CustomEvent("basecoat:initialized"));
	};
	window.basecoat && window.basecoat.register("sidebar", ".sidebar", e);
})();
(() => {
	const t = new WeakMap(),
		e = (t) => t.disabled || "true" === t.getAttribute("aria-disabled"),
		r = (r) => {
			const i = t.get(r);
			if (!i) return;
			if (
				(Object.assign(
					i,
					((t) => {
						const e = t.querySelector('[role="tablist"]'),
							r = e ? Array.from(e.querySelectorAll('[role="tab"]')) : [],
							i = r
								.map((t) =>
									document.getElementById(t.getAttribute("aria-controls")),
								)
								.filter(Boolean);
						return { tablist: e, tabs: r, panels: i };
					})(r),
				),
				!i.tablist)
			)
				return;
			const a =
				i.tabs.find(
					(t) => "true" === t.getAttribute("aria-selected") && !e(t),
				) || i.tabs.find((t) => !e(t));
			a && r.select(a, !1);
		},
		i = (i) => {
			if (i.dataset.tabsInitialized) return;
			const a = {};
			t.set(i, a), (i.refresh = () => r(i));
			if (
				((i.select = (t, r = !1) => {
					if (!t || e(t)) return;
					a.tabs.forEach((t) => {
						t.setAttribute("aria-selected", "false"),
							t.setAttribute("tabindex", "-1");
						const e = document.getElementById(t.getAttribute("aria-controls"));
						e && (e.hidden = !0);
					}),
						t.setAttribute("aria-selected", "true"),
						t.setAttribute("tabindex", "0");
					const i = document.getElementById(t.getAttribute("aria-controls"));
					i && (i.hidden = !1), r && t.focus();
				}),
				r(i),
				!a.tablist)
			)
				return (t.delete(i), delete i.refresh, void delete i.select);
			const n = (t) => {
					const e = t.target.closest('[role="tab"]');
					e && i.select(e);
				},
				s = (t) => {
					const r = t.target;
					if (!a.tabs.includes(r)) return;
					const n = a.tabs.filter((t) => !e(t)),
						s = n.indexOf(r),
						l = a.tablist.getAttribute("aria-orientation") || "horizontal";
					if (-1 === s) return;
					let o;
					"ArrowRight" === t.key &&
						"horizontal" === l &&
						(o = n[(s + 1) % n.length]),
						"ArrowLeft" === t.key &&
							"horizontal" === l &&
							(o = n[(s - 1 + n.length) % n.length]),
						"ArrowDown" === t.key &&
							"vertical" === l &&
							(o = n[(s + 1) % n.length]),
						"ArrowUp" === t.key &&
							"vertical" === l &&
							(o = n[(s - 1 + n.length) % n.length]),
						"Home" === t.key && (o = n[0]),
						"End" === t.key && (o = n[n.length - 1]),
						o && (t.preventDefault(), i.select(o, !0));
				};
			a.tablist.addEventListener("click", n),
				a.tablist.addEventListener("keydown", s),
				(i._destroy = () => {
					a.tablist.removeEventListener("click", n),
						a.tablist.removeEventListener("keydown", s),
						t.delete(i),
						delete i.refresh,
						delete i.select;
				}),
				(i.dataset.tabsInitialized = "true"),
				i.dispatchEvent(new CustomEvent("basecoat:initialized"));
		};
	window.basecoat &&
		window.basecoat.register("tabs", {
			selector: ".tabs:not([data-tabs-initialized])",
			init: i,
			refresh: r,
		});
})();
(() => {
	let t;
	const e = new WeakMap();
	let o = !1;
	const n = {
		success:
			'<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
		error:
			'<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
		info: '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
		warning:
			'<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
	};
	function i(t) {
		if (t.dataset.toastInitialized) return;
		const n = parseInt(t.dataset.duration),
			i = -1 !== n ? n || ("error" === t.dataset.category ? 5e3 : 3e3) : -1,
			a = { remainingTime: i, timeoutId: null, startTime: null };
		-1 !== i &&
			(o
				? (a.timeoutId = null)
				: ((a.startTime = Date.now()),
					(a.timeoutId = setTimeout(() => s(t), i)))),
			e.set(t, a),
			(t.close = () => s(t)),
			(t._destroy = () => {
				clearTimeout(a.timeoutId), e.delete(t), delete t.close;
			}),
			(t.dataset.toastInitialized = "true");
	}
	function a() {
		!o &&
			t &&
			((o = !0),
			t.querySelectorAll('.toast:not([aria-hidden="true"])').forEach((t) => {
				if (!e.has(t)) return;
				const o = e.get(t);
				o.timeoutId &&
					(clearTimeout(o.timeoutId),
					(o.timeoutId = null),
					(o.remainingTime -= Date.now() - o.startTime));
			}));
	}
	function r() {
		o &&
			t &&
			((o = !1),
			t.querySelectorAll('.toast:not([aria-hidden="true"])').forEach((t) => {
				if (!e.has(t)) return;
				const o = e.get(t);
				-1 === o.remainingTime ||
					o.timeoutId ||
					(o.remainingTime > 0
						? ((o.startTime = Date.now()),
							(o.timeoutId = setTimeout(() => s(t), o.remainingTime)))
						: s(t));
			}));
	}
	function s(t) {
		if (!t || !e.has(t)) return;
		const o = e.get(t);
		clearTimeout(o.timeoutId),
			e.delete(t),
			t.contains(document.activeElement) && document.activeElement.blur(),
			t.setAttribute("aria-hidden", "true"),
			t.addEventListener("transitionend", () => t.remove(), { once: !0 });
	}
	window.basecoat &&
		(window.basecoat.register(
			"toaster",
			"#toaster:not([data-toaster-initialized])",
			function (e) {
				if (e.dataset.toasterInitialized) return;
				t = e;
				const o = (t) => {
					const e = t.target.closest(".toast footer a"),
						o = t.target.closest(".toast footer button");
					(e || o) && s(t.target.closest(".toast"));
				};
				t.addEventListener("mouseenter", a),
					t.addEventListener("mouseleave", r),
					t.addEventListener("click", o),
					(e.toast = (t = {}) => {
						const o = (function (t) {
							const {
									category: e = "info",
									title: o,
									description: i,
									action: a,
									cancel: r,
									duration: s,
									icon: l,
								} = t,
								d = l || (e && n[e]) || "",
								c = o ? `<h2>${o}</h2>` : "",
								u = i ? `<p>${i}</p>` : "",
								h = a?.href
									? `<a href="${a.href}" class="btn" data-toast-action>${a.label}</a>`
									: a?.onclick
										? `<button type="button" class="btn" data-toast-action onclick="${a.onclick}">${a.label}</button>`
										: "",
								m = r
									? `<button type="button" class="btn h-6 text-xs px-2.5 rounded-sm" data-variant="outline" data-toast-cancel onclick="${r?.onclick || ""}">${r.label}</button>`
									: "",
								v = `\n      <div\n        class="toast"\n        role="${"error" === e ? "alert" : "status"}"\n        aria-atomic="true"\n        ${e ? `data-category="${e}"` : ""}\n        ${void 0 !== s ? `data-duration="${s}"` : ""}\n      >\n        <div class="toast-content">\n          ${d}\n          <section>\n            ${c}\n            ${u}\n          </section>\n          ${h || m ? `<footer>${h}${m}</footer>` : ""}\n        </div>\n      </div>\n    `,
								w = document.createElement("template");
							return ((w.innerHTML = v.trim()), w.content.firstChild);
						})(t);
						return (e.appendChild(o), i(o), o);
					}),
					(e.closeAll = () => {
						e.querySelectorAll('.toast:not([aria-hidden="true"])').forEach(s);
					}),
					t.querySelectorAll(".toast:not([data-toast-initialized])").forEach(i),
					(t._destroy = () => {
						t.removeEventListener("mouseenter", a),
							t.removeEventListener("mouseleave", r),
							t.removeEventListener("click", o),
							t
								.querySelectorAll(".toast[data-toast-initialized]")
								.forEach((t) => t._destroy?.()),
							delete t.toast,
							delete t.closeAll,
							t === e && (t = null);
					}),
					(t.dataset.toasterInitialized = "true"),
					t.dispatchEvent(new CustomEvent("basecoat:initialized"));
			},
		),
		window.basecoat.register(
			"toast",
			".toast:not([data-toast-initialized])",
			i,
		));
})();
