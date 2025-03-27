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

import { BaseVoice, ComponentEvent, Intent } from 'orionos-eve-core';
import { AvatarEvent } from './AvatarEvent';
import { AvatarViewModel } from './AvatarViewModel';

export class AvatarVoice extends BaseVoice {
    private viewModel: AvatarViewModel;

    public constructor(viewModel: AvatarViewModel) {
        super('AvatarVoice');

        this.viewModel = viewModel;
        this.viewModel.setVoice(this);
    }

    public speak = (): void => {
        // let componentEvent: ComponentEvent = avatarStore.getComponentEvent();
        // this.play(componentEvent);
    };

    public onListenCallback = (
        intent: string,
        result: any,
        id: any,
        text: any
    ): boolean => {
        console.log('Portal_AvatarVoice', ' onListenCallback:: intent:' + intent + ' result:' + result + ' id:' + id);
        switch (intent) {
            case Intent.guide_stop:
            case Intent.command_stop:
            case 'cafe_meal&cancel':
                this.viewModel.stopNavigation(id);
                return true;

            case Intent.reset_head_with_angle:
                this.viewModel.resetHead();
                return true;

            case Intent.exec_voice_cmd:
                let value = JSON.stringify(result.result).replace(/"/g, "");
                this.viewModel.queryByText(id, value);
                return true;

            case Intent.guide:
                // TODO: Navigation
                let results = JSON.parse(result.slots);
                let destination;
                if (results.destination) {
                    destination = results.destination[0].value;
                }
                this.viewModel.startNavigation(id, destination);
                return true;

            case Intent.full_control_open:
                return true;

            case Intent.full_control_close:
                this.viewModel.closeAvatar(id);
                this.viewModel._voiceTrigger(AvatarEvent.finish, result);
                return true;

            default:
                this.viewModel.voiceInput(intent, result, {}, {});
                return true;
        }
    };
}
