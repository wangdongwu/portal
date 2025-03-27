import React from 'react';
import { WakeUpProvider } from './WakeUpProvider';
import { WakeUpViewModel } from './WakeUpViewModel';

export class WakeUpScreen<Props> extends React.Component<Props> {

    private wakeUpAction?: WakeUpViewModel;
    public constructor(props: Props) {
        super(props);
        console.log("FromMini","WakeUpScreen init");
    }

    public setActions = (wakeViewModel: WakeUpViewModel): void => {
        this.wakeUpAction = wakeViewModel;
    };
    public render(): React.ReactChild | null {
        return (<>
            <WakeUpProvider
                {...this.props}
                setActions={this.setActions}
            />
        </>);
    }

}
