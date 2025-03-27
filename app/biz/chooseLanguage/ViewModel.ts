/*
 * Copyright (C) 2017 OrionStar Technology Project
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { BaseViewModel ,speechApi} from 'orionos-eve-core';
import { LanguageEvent } from './LanguageEvent';

export class LanguageViewModel extends BaseViewModel {

    public constructor() {
        super('language');
    }

    public onStart(): void {
        speechApi.setRecognizable(true);
    }

    public onStop(): void {

    }

    public exit = (): void => {
        this._uiTrigger(LanguageEvent.BACK, {});
    };

}
