import React, { Component, ReactChild } from 'react';
import {
    Image,
    Modal,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native';
import {
    BaseComponentProps
} from 'orionos-eve-core';
import I18n from "../../../source/res/I18n";


interface FacePrivacyViewState {
    secondNum: number;
}

export interface FacePrivacyViewProps extends BaseComponentProps {
    onCancel: () => void;
}


export class FacePrivacyView extends Component<FacePrivacyViewProps, FacePrivacyViewState> {
    private TAG: string = 'FacePrivacyView';

    private countInterval: any;

    public constructor(props: FacePrivacyViewProps) {
        super(props);
        console.log(this.TAG, 'constructor');
        this.state = {
            secondNum: 10
        };
    }

    public componentWillUnmount(): void {
        this.toExit();
    }

    private initExitInterval = (): void => {
        console.log(this.TAG,'initExitInterval',this.state.secondNum);
        this.countInterval && clearInterval(this.countInterval);
        this.countInterval = setInterval(() => {
            this.setState({
                secondNum: this.state.secondNum - 1
            }, () => {
                if (this.state.secondNum == 0) {
                    this.toExit();
                }
            });
        }, 1 * 1000);
    }
    private toExit = (): void => {
        console.log(this.TAG,'toExit');
        this.props && this.props.onCancel();
        this.countInterval && clearInterval(this.countInterval);
    };

    public render(): ReactChild {
        return (
            <View style={{ width: '100%', height: '100%' }}>
                <Modal
                    visible={true}
                    transparent={true}
                    animationType={'fade'}
                    onShow={() => {
                        this.initExitInterval();
                    }}
                >
                        <View
                            style={{
                                justifyContent: 'center',
                                alignItems: 'center',
                                width: '100%',
                                height: '100%'
                            }}
                        >
                            <TouchableWithoutFeedback>
                                <View
                                    style={{
                                        width: 219,
                                        height: 208,
                                        backgroundColor: 'white',
                                        borderRadius: 11,
                                        alignItems: 'center'
                                    }}
                                >

                                    <Text style={{ color: '#555D61', marginTop: 18, fontSize: 13 }}>
                                        {I18n.t('privacyProtocol')}
                                    </Text>

                                    <Text style={{ marginTop: 6, color: '#818A98', fontSize: 9 }}>
                                        {I18n.t('viewPrivacyProtocol')}
                                    </Text>

                                    <Image
                                        style={{
                                            width: 91,
                                            height: 91,
                                            marginTop: 11
                                        }}
                                        source={require('../../../../img/home/pop_privacy.png')}
                                    >
                                    </Image>

                                    <View style={{
                                        backgroundColor: '#E1E7EA',
                                        width: '80%',
                                        height: 0.29,
                                        marginTop: 12
                                    }}/>
                                    <TouchableOpacity
                                        activeOpacity={0.5}
                                        onPress={() => {
                                           this.toExit();
                                        }}
                                    >
                                        <View
                                            style={{
                                                width: '100%',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginTop: 12
                                            }}
                                        >
                                            <Text style={{ color: '#99A3A8', fontSize: 11 }}>
                                                {I18n.t('close')}{this.state.secondNum}{I18n.t('rightBracket')}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>

                                </View>
                            </TouchableWithoutFeedback>
                        </View>

                </Modal>

            </View>
        );
    }

}
