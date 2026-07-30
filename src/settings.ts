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

import { App, PluginSettingTab, Setting, SettingDefinitionItem } from 'obsidian';
import ZettelcleanPlugin from './main';

export type PrefixMode = 'timeid' | 'date';

export interface ZettelcleanSettings {
	prefixMode: PrefixMode;
}

export const DEFAULT_SETTINGS: ZettelcleanSettings = {
	prefixMode: 'timeid',
};

const PREFIX_LABELS: Record<string, string> = {
	timeid: 'Timestamp only (12-18 digits)',
	date: 'Timestamp and date (yyyy-mm-dd)',
};

export class ZettelcleanSettingTab extends PluginSettingTab {
	plugin: ZettelcleanPlugin;

	constructor(app: App, plugin: ZettelcleanPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	// Modern declarative settings (Obsidian 1.13+): the tab renders and indexes
	// these for settings search. Ignored on older versions, which use display().
	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'Recognized filename prefixes',
				desc: 'Which leading prefixes mark a note for slug syncing.',
				control: {
					type: 'dropdown',
					key: 'prefixMode',
					defaultValue: 'timeid',
					options: PREFIX_LABELS,
				},
			},
		];
	}

	getControlValue(key: string): unknown {
		return this.plugin.settings[key as keyof ZettelcleanSettings];
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		this.plugin.settings[key as keyof ZettelcleanSettings] =
			value as PrefixMode;
		await this.plugin.saveSettings();
	}

	// Imperative fallback for Obsidian < 1.13 (e.g. 1.12.x). Not called on 1.13+
	// once getSettingDefinitions() returns a non-empty array.
	display(): void {
		this.containerEl.empty();
		new Setting(this.containerEl)
			.setName('Recognized filename prefixes')
			.setDesc('Which leading prefixes mark a note for slug syncing.')
			.addDropdown((d) => {
				for (const [value, label] of Object.entries(PREFIX_LABELS)) {
					d.addOption(value, label);
				}
				d.setValue(this.plugin.settings.prefixMode).onChange(
					async (value) => {
						this.plugin.settings.prefixMode = value as PrefixMode;
						await this.plugin.saveSettings();
					},
				);
			});
	}
}
