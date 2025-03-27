import React, { Component, ReactChild } from 'react';
import {
    Modal,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
    StyleSheet
} from 'react-native';
import {BaseComponentProps} from "orionos-eve-core";

import I18n from '../../../source/res/I18n';
import {RegisterUtils} from "../../../utils/RegisterUtils";
import {FacePrivacyView} from "./FacePrivacyView";



const styles = StyleSheet.create({
    line: {
        width: '90%',
        height: 1 / 3.5,
        backgroundColor: '#E1E7EA'
    },
    buttonContainer: {
        flexDirection: 'row',
        height: 40,
        justifyContent: 'center',
        alignItems: 'center'
    },
    verticalLine: {
        width: 1,
        height: 23,
        backgroundColor: '#E1E7EA'
    },
    btn: {
        width: '50%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    },
    cancelText: {
        alignItems: 'center',
        fontSize: 11,
        color: '#99A3A8'
    },
    confirmText: {
        alignItems: 'center',
        fontSize: 11,
        color: '#55C3FB'
    }
})





interface FacePrivacyChooseState {
    isShowPrivacy: boolean;
    secondNum: number;
}


export class FacePrivacyChoose extends Component<BaseComponentProps, FacePrivacyChooseState> {

    private TAG: string = 'FacePrivacyChoose';

    private countInterval: any;

    public constructor(props: BaseComponentProps) {
        super(props);
        console.log(this.TAG, 'constructor');
        this.state = {
            isShowPrivacy: false,
            secondNum: 5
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
        RegisterUtils.getInstance().setFacePrivacyChoose(false);
        this.countInterval && clearInterval(this.countInterval);
    };


    private onCancel = (): void => {
        console.log(this.TAG, 'onCancel');
        this.toExit();
    }

    private onConfirm = (): void => {
        console.log(this.TAG, 'onConfirm');
        RegisterUtils.getInstance().setRegisterAsk(true);
        this.toExit();
    }

    private showPrivacy = (): void => {
        console.log(this.TAG, 'showPrivacy');
        this.countInterval && clearInterval(this.countInterval);
        this.setState({ isShowPrivacy:true});
    }
    private disPrivacy = (): void => {
        console.log(this.TAG, 'disPrivacy');
        this.setState({
            isShowPrivacy:false,
            secondNum:5
        });
    }

    public render(): ReactChild {
         if(this.state.isShowPrivacy){
            return (
                    <FacePrivacyView
                        onCancel={() => {
                            console.log(this.TAG, 'FacePrivacyView onCancel');
                            this.disPrivacy();
                        }}
                    />
                );
         }else{
             return this.chooseView();
         }
    }


    public chooseView(): ReactChild {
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
                                        width: 269,
                                        height: 151,
                                        backgroundColor: 'white',
                                        borderRadius: 9,
                                        alignItems: 'center',
                                        justifyContent: 'flex-end'
                                    }}
                                >
                                    <View style={{
                                        marginBottom:17
                                    }}>

                                        <Text style={{ color: '#555D61',fontSize: 13,lineHeight:19,textAlign: 'center',width:217,marginBottom: 14}}>
                                            {I18n.t('facePrivacyChooseMsg1')}
                                        </Text>
                                        <View style={{
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexDirection: 'row'
                                        }}>
                                            <Text style={{ color: '#555D61',fontSize: 13 }}>
                                                {I18n.t('seeDetails')}
                                            </Text>
                                            <TouchableOpacity
                                                onPress={this.showPrivacy}
                                            >
                                                <Text style={{ color: '#55C3FB',fontSize: 13 }}>
                                                    《{I18n.t('privacyProtocol')}》
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    <View style={styles.line} />
                                    <View style={styles.buttonContainer}>
                                        <TouchableOpacity
                                            style={styles.btn}
                                            onPress={this.onCancel}
                                        >
                                            <Text style={styles.cancelText}>
                                                {I18n.t('refuse')}({this.state.secondNum}s)
                                            </Text>
                                        </TouchableOpacity>
                                        <View style={styles.verticalLine} />
                                        <TouchableOpacity
                                            style={styles.btn}
                                            onPress={() => {
                                                this.onConfirm();
                                            }}
                                        >
                                            <Text style={styles.confirmText}>
                                                {I18n.t('agree')}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>

                                </View>
                            </TouchableWithoutFeedback>
                        </View>


                </Modal>

            </View>
        );
    }

}
