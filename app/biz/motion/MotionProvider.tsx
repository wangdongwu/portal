import * as React from 'react';
import { observer } from 'mobx-react';
import {
    BaseComponent,
    BaseVoice,
    HeadTurnComponent,
    BaseComponentProps,
    triggerManager
} from 'orionos-eve-core';

import { motionStore } from './MotionModel';
import { MotionViewModel } from './MotionViewModel';
import { BaseMotionTrigger } from './BaseMotionTrigger';

triggerManager.addTrigger(new BaseMotionTrigger());

@observer
export class MotionProvider<Props extends BaseComponentProps>
    extends BaseComponent<BaseComponentProps, MotionViewModel, BaseVoice> {

    public constructor(props: Props) {
        super(props, true);

        let motionViewModel = new MotionViewModel(
            props.navigation.state.params.result.type
        );
        this.setViewModel(motionViewModel);
        console.log("FromMini","MotionProvider init");
    }

    public componentDidMount(): void {
        super.componentDidMount();
    }

    public componentWillUnmount(): void {
        super.componentWillUnmount();
    }

    public render(): React.ReactNode {
        let headTurnParam = motionStore.getHeadTurnParam();

        return (
            <>
                {motionStore.isHeadRotate() ? (
                    <HeadTurnComponent
                        param={headTurnParam}
                        onFinish={
                            this.viewModel && this.viewModel.onHeadTurnFinish
                        }
                    />
                ) : null}
            </>
        );
    }
}
