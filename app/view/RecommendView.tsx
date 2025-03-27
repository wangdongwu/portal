import React, { Component } from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { speechApi } from 'orionos-eve-core';
import { observer } from 'mobx-react';
import { homeStore } from '../model/HomeModel';
import I18n from '../source/res/I18n';

const styles = StyleSheet.create({
    view: {
        width: 292,
        height: 101,
        justifyContent: 'center',
        top: 12,
        backgroundColor: 'white',
        borderRadius: 9,
        alignItems: 'center'
    },
    text: {
        color: '#4A4A4A',
        fontSize: 17,
        margin: 18
    },
    ButtonView: {
        marginTop: -2,
        marginBottom: 11,
        width: 240,
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    cancelButton: {
        width: 109,
        height: 31,
        borderColor: '#9B9B9B',
        borderWidth: 1,
        borderRadius: 17,
        textAlign: 'center',
        textAlignVertical: 'center',
        fontSize: 11,
        color: '#2D2D2D'
    },
    confirmButton: {
        width: 109,
        height: 31,
        backgroundColor: '#55C3FB',
        borderRadius: 17,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center'
    },
    confirmButtonIcon: {
        width: 9,
        height: 12
    },
    confirmButtonText: {
        fontSize: 11,
        color: 'white',
        marginLeft: 6
    }
});

export interface RecommendProps {
    onCancel?: (needStartSilence: boolean) => void;
    onConfirm?: () => void;
}

@observer
export class RecommendView extends Component<RecommendProps> {

    private readonly TAG = 'RecommendView';
    private countDownTimer: any;
    public state = { countDown: 5 };

    public startCountDownTimer(): void {
        console.log(this.TAG, 'start countDown');
        this.countDownTimer && clearInterval(this.countDownTimer);
        this.countDownTimer = setInterval((): void => {
            this.setState({
                countDown: this.state.countDown - 1
            });
            if (this.state.countDown === 0) {
                this.cancelRecommend(true);
            }
        }, 1000);
    }

    public componentWillUnmount(): void {
        console.log(this.TAG, 'RecommendView componentWillUnmount');
        this.countDownTimer && clearInterval(this.countDownTimer);
    }

    public render(): React.ReactNode {
        console.log(this.TAG, 'render');
        if (!homeStore.isShowRecommendView()) {
            return null;
        }
        let recommend = homeStore.getRecommend();
        return (
            <View style={styles.view}>
                <Text style={styles.text}>{recommend.screenText}</Text>
                <View style={styles.ButtonView}>
                    <Text
                        onPress={() => {
                            speechApi.playText(-1, I18n.t('ok'));
                            this.cancelRecommend();
                        }}
                        style={styles.cancelButton}>
                        {recommend.cancelText}({this.state.countDown}s)
                    </Text>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => {
                            this.confirmRecommend();
                        }}
                        style={styles.confirmButton}>
                        <Image
                            style={styles.confirmButtonIcon}
                            source={require('../../img/home/home_mic_img.png')}/>
                        <Text
                            style={styles.confirmButtonText}>
                            {recommend.confirmText}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>);
    }

    public cancelRecommend(stopByTimer: boolean = false): void {
        this.hideView();
        this.props.onCancel && this.props.onCancel(
            homeStore.getRecommend().needStartSilence && stopByTimer);
    }

    public confirmRecommend(): void {
        this.hideView();
        this.props.onConfirm && this.props.onConfirm();
    }

    private hideView(): void {
        console.log(this.TAG, 'RecommendView hideView');
        homeStore.hideRecommendView();
        this.setState({
            countDown: 5
        });
        this.countDownTimer && clearInterval(this.countDownTimer);
    }
}
