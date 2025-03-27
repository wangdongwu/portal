import { BaseVoice } from 'orionos-eve-core';
import { ChargeViewModel } from './ChargeViewModel';

export class ChargeVoice extends BaseVoice {
    public viewModel: ChargeViewModel;

    public constructor(viewModel: ChargeViewModel) {
        super('ChatVoice');
        this.viewModel = viewModel;
    }

    public speak = (): void => {
    };
    public onListenCallback = (
        intent: string,
        result: any,
        id: any,
        text: any
    ): boolean => {
        //result = result.data
        console.log('Charge Voice==========:' + JSON.stringify(intent));
        return false;
    };
}
