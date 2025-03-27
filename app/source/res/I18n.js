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

import I18n from 'react-native-i18n';
import en from './en';
import zhCN from './zhCN';
import koKR from "./koKR";
import ja from "./ja";
import th from './th';
import ru from './ru';
import de from './de';
import tr from './tr';
import es from './es';
import pt from './pt';
import fr from './fr';
import it from './it';
import nl from './nl';
import ar from './ar';
import pl from './pl';
import id from './id';
import da from './da';
import ms from './ms';
import zhTW from './zhTW';
import zhGD from './zhGD';
import sv from './sv';
import fi from './fi';
import nb from './nb';
import ro from './ro';
import vi from './vi';
import fil from './fil';
import cs from './cs';

I18n.fallbacks = true;

I18n.defaultLocale = 'en';

I18n.translations = {
    'en': en,
    'zh': zhCN,
    'ko': koKR,
    'ja': ja,
    'th': th,
    'ru': ru,
    'de': de,
    'tr': tr,
    'es': es,
    'pt': pt,
    'fr': fr,
    'it': it,
    'nl': nl,
    'ar': ar,
    'pl': pl,
    'id': id,
    'in': id,
    'da': da,
    'ms': ms,
    'zh-TW': zhTW,
    'zh-GD': zhGD,
    'sv': sv,
    'fi': fi,
    'nb': nb,
    'ro': ro,
    'vi': vi,
    'fil': fil,
    'cs': cs
};

export default I18n;
