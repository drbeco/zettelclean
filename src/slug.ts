// *************************************************************************
// * (C)opyright 2026         by Ruben Carlo Benante                       *
// *                                                                       *
// * This program is free software; you can redistribute it and/or modify  *
// *  it under the terms of the GNU General Public License as published by *
// *  the Free Software Foundation, either version 3 of the License, or    *
// *  (at your option) any later version.                                  *
// *                                                                       *
// * This program is distributed in the hope that it will be useful,       *
// *  but WITHOUT ANY WARRANTY; without even the implied warranty of       *
// *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the        *
// *  GNU General Public License for more details.                         *
// *                                                                       *
// * You should have received a copy of the GNU General Public License     *
// *  along with this program.  If not, see http://www.gnu.org/licenses/.  *
// *                                                                       *
// * Contact author at:                                                    *
// *  Ruben Carlo Benante                                                  *
// *  rcb@beco.cc                                                          *
// *************************************************************************

// Pure string logic for zettelclean. No Obsidian imports, so it is unit-testable
// in isolation. The transform is always one-way (H1 -> filename), which lets us
// freely drop characters without worrying about a reverse mapping.

// A TIMEID is the leading run of 12 to 18 digits, ending at any non-digit or
// end-of-name (so "202607290947 test" and "202607290947-slug" both qualify).
// 12-18 because collision-avoidance may append extra digits to a 14-digit stamp.
const TIMEID_RE = /^(\d{12,18})(?=\D|$)/;

// Return the immutable id prefix, or null if this file is not a zettel.
export function extractTimeId(basename: string): string | null {
	const m = basename.match(TIMEID_RE);
	return m?.[1] ?? null;
}

// A date prefix is yyyy-mm-dd, ending at any non-digit or end-of-name. Fixed digit
// counts with literal dashes, so it captures exactly the date and never breaks at the
// first dash.
const DATE_RE = /^(\d{4}-\d{2}-\d{2})(?=\D|$)/;

// The immutable prefix: a TIMEID always; a yyyy-mm-dd date too when allowDate. null if
// unrecognized. A TIMEID is pure digits and a date has dashes, so the two are disjoint.
export function extractPrefix(
	basename: string,
	allowDate: boolean,
): string | null {
	const t = extractTimeId(basename);
	if (t) return t;
	if (allowDate) return basename.match(DATE_RE)?.[1] ?? null;
	return null;
}

// text (an H1 or a folder name) -> ASCII, case-preserving, dash-separated slug.
// Shared by the file-rename sync and the folder-slug menu.
export function generateSlug(text: string): string {
	return text
		.normalize('NFKD') // split accented letters into base + combining mark
		.replace(/[̀-ͯ]/g, '') // strip the combining marks (c-cedilla -> c)
		.replace(/[^a-zA-Z0-9]+/g, '-') // non-alphanumerics -> one dash (case kept)
		.replace(/^-+|-+$/g, ''); // trim leading/trailing dashes
}

// Reassemble; an empty slug collapses to the bare id.
export function buildFilename(id: string, slug: string): string {
	return slug ? `${id}-${slug}` : id;
}

// Sticky rule. The target basename for a recognized note, or null if it is not a zettel.
// The tail follows the H1 when that yields a slug; otherwise the existing filename tail is
// kept and cleaned; a name with no usable title is left untouched (never collapsed to bare).
export function computeBasename(
	basename: string,
	h1: string,
	allowDate: boolean,
): string | null {
	const prefix = extractPrefix(basename, allowDate);
	if (prefix === null) return null;
	const rawTail = basename.slice(prefix.length); // generateSlug trims leading separators
	const tail = generateSlug(h1) || generateSlug(rawTail);
	if (!tail) return basename; // nothing sluggable (e.g. "2026-07-30 !!!") -> leave untouched
	return buildFilename(prefix, tail);
}
