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
import { HorizontalListView } from '../../biz/home/template/HorizontalListView';
import { StandardView } from '../../biz/home/template/StandardView';
import { CardView } from '../../biz/home/template/CardView';
import { SimpleView} from "../../biz/home/template/SimpleView";

export default {
    standard: StandardView, // 标准式模板
    card: CardView, // 卡片式模板
    list: HorizontalListView, // 列表式模板
    simple: SimpleView, // 简洁式模板

    isShowBubble: true,
    showScreenTextView: true,


    //首页title字符限制
    homeTitleLimit: 6
};

