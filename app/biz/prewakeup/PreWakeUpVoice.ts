import {BaseVoice,ComponentEvent} from 'orionos-eve-core';
import {PreWakeUpEvent} from './PreWakeUpEvent';
import {PreWakeUpViewModel} from './PreWakeUpViewModel';
import {preWakeUpStore} from './PreWakeUpModel';
import I18n from '../../source/res/I18n';

export class PreWakeUpVoice extends BaseVoice {
    private viewModel: PreWakeUpViewModel;
    private playText: [string, string, string, string, string];

    public constructor(viewModel: PreWakeUpViewModel) {
        super('WakeUpVoice');
        this.viewModel = viewModel;
        this.viewModel.setVoice(this);
        this.playText = I18n.t('wakeupResponse');
    }

    public speak = (): void => {
        let componentEvent: ComponentEvent = preWakeUpStore.getComponentEvent();
        this.play(componentEvent);
    };

    public onListenCallback = (
        intent: string,
        result: any,
        id: any,
        text: any
    ): boolean => {
        console.log(
            'onListenCallback result: WakeUpVoice ',
            intent,
            result,
            'id ',
            id,
            'text ',
            text
        );
        switch (intent) {
            case 'req_speech_wakeup':
                this.viewModel.stopPlayer();
                this.viewModel._voiceTrigger(
                    PreWakeUpEvent.voiceWakeup,
                    {angle: result},
                    1
                );
                return true;
            case 'goCharging':
            case 'navigation':
                return false;
            default:
                return false;
        }
    };
}
