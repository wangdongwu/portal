import React, { Component } from 'react';
import { StyleSheet, TouchableOpacity, View, Text, Image } from 'react-native';
import { observer } from 'mobx-react';

import I18n from '../../source/res/I18n';
import { homeStore } from '../../model/HomeModel';

const style = StyleSheet.create({
    parent: {
        width: 124,
        height: 34.2,
        alignItems: 'center',
        justifyContent: 'center',
    },

    backView: {
        height: 30,
        backgroundColor: '#001b3e',
        borderRadius: 28.6,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        top: 50,
        flex: 1
    },
    backText: {
        fontSize: 14.3,
        color: '#FFFFFF',
        marginLeft: 7.5,
        marginRight: 14.85
    },
    leftImage: {
        width: 23.5,
        height: 23.5,
        marginLeft: 5.7,
        paddingLeft: 3
    }
});

/**
 * 请戴好口罩提示框
 * 是否有口罩: 0: normal 正常，1: light 高光，2: blur 模糊，3: hide 遮挡
 */
@observer
export class MaskDetectionToast extends Component {

    private TAG: string = 'MaskDetectionToast';
    private toastTimer: any;
    private DISMISS_TIME: number = 5000;

    public constructor() {
        super('MaskDetectionToast');
    }

    public render(): any {
        let status = homeStore.isShowMaskView();
        console.log(this.TAG, 'render show mask view ', status);
        //显示隐藏view
        if (!status) {
            return null;
        }
        this.startTimer();
        return (
            <View style={style.parent}>
                <TouchableOpacity
                    onPress={this._onCancel}>
                    <View style={style.backView}>

                        <View>
                            <Image
                                style={style.leftImage}
                                source={require('../../../img/home/toast_icon_mask.png')}>
                            </Image>
                        </View>

                        <View>
                            <Text style={style.backText}>
                                {I18n.t('noMaskToast')}
                            </Text>
                        </View>

                    </View>
                </TouchableOpacity>
            </View>
        );
    }

    private _onCancel() {
        console.log(this.TAG, '_onCancel');
        homeStore.setShowMaskView(false);
    }

    public startTimer() {
        console.log(this.TAG, 'render startTimer');
        this.toastTimer && clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => {
            console.log(this.TAG, 'render toastTimer out');
            homeStore.setShowMaskView(false);
        }, this.DISMISS_TIME);
    }

    public componentDidMount(): void {
        console.log(this.TAG, 'Toast componentDidMount');
    }

    public componentWillUnmount(): void {
        console.log(this.TAG, 'Toast componentWillUnmount clear timer');
        this.toastTimer && clearTimeout(this.toastTimer);
    }
}
