import { enterComponent, exitComponent } from "./hooks.js";
import { effect, isSignal } from "./signals.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const EVENTS = Symbol("events");
const TAG = Symbol("tag");

export function h(tag, props, ...children) {
	if (typeof tag === "function") {
		const token = enterComponent(tag);

		try {
			return tag({ ...props, children });
		} finally {
			exitComponent(token);
		}
	}

	const el =
		tag === "svg"
			? document.createElementNS(SVG_NS, tag)
			: document.createElement(tag);

	el[TAG] = tag;

	for (const [k, v] of Object.entries(props ?? {})) {
		if (k.startsWith("on")) {
			const type = k.slice(2).toLowerCase();
			el.addEventListener(type, v);
			(el[EVENTS] ??= []).push([type, v]);
		} else el.setAttribute(k, v);
	}

	append(el, children);
	return el;
}

function append(parent, children) {
	for (const c of children.flat(Infinity)) {
		if (c == null || c === false) continue;

		if (isSignal(c)) {
			const node = document.createTextNode("");
			parent.append(node);
			effect(() => {
				node.data = String(c.value);
			});
			continue;
		}

		if (c instanceof DocumentFragment) {
			append(parent, [...c.childNodes]);
			continue;
		}

		if (c instanceof Node) {
			parent.append(inSvgNamespace(c, parent));
		} else {
			parent.append(document.createTextNode(String(c)));
		}
	}
}

function inSvgNamespace(node, parent) {
	if (parent.namespaceURI !== SVG_NS) return node;
	if (parent.localName === "foreignObject") return node;
	if (node.nodeType !== 1 || node.namespaceURI === SVG_NS) return node;

	const el = document.createElementNS(SVG_NS, node[TAG] ?? node.localName);

	for (const { name, value } of [...node.attributes]) {
		el.setAttribute(name, value);
	}

	for (const [type, listener] of node[EVENTS] ?? []) {
		el.addEventListener(type, listener);
	}

	append(el, [...node.childNodes]);
	return el;
}

export const Fragment = (props) => {
	const frag = document.createDocumentFragment();
	append(frag, props.children);
	return frag;
};

globalThis.h = h;
globalThis.Fragment = Fragment;
