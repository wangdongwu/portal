import React from 'react';
import { View, Text, Image, Dimensions } from 'react-native';
import { observer } from 'mobx-react';
import { ChargeViewModel } from './ChargeViewModel';
import { chargeStore } from './ChargeModel';

import I18n from '../../source/res/I18n';
import { FeatureConfig } from '../../base/config/FeatureConfig';

const Display = require('react-native-display').default;

interface ChargeProps {
    vm: ChargeViewModel;
    navigation: any;
}

const getScreenWidth = (): number => Dimensions.get('screen').width;
const getScreenHeight = (): number => Dimensions.get('screen').height;

@observer
export class ChargeView extends React.Component<ChargeProps> {
    public props: ChargeProps;
    private isRecognitionViewShow = false;

    public constructor(props: ChargeProps) {
        super(props);
        this.props = props;
        this.isRecognitionViewShow = global.recognition && global.recognition.isShow();
    }

    public componentDidMount(): void {
        global.recognition && global.recognition.setShow(false);
    }

    public componentWillUnmount(): void {
        global.recognition && global.recognition.setShow(this.isRecognitionViewShow);
    }

    public render(): React.ReactNode {
        return (
            <View
                style={{
                    backgroundColor: '#00091B',
                    width: getScreenWidth(),
                    height: '100%'
                }}
            >
                <Display
                    style={{ width: '100%', height: '100%' }}
                    enable={chargeStore.getChargeStep() === 0}
                >
                    <Text
                        style={{
                            textAlign: 'center',
                            marginTop: 26,
                            color: 'white',
                            fontSize: 19
                        }}
                    >
                        {chargeStore.isChargingWire() ? I18n.t('goChargingLocate') : I18n.t('goCharging')}
                    </Text>
                    <Image
                        style={{
                            alignSelf: 'center',
                            width: '50%',
                            height: '70%'
                        }}
                        source={FeatureConfig.isMeissa2Product()
                            ? require('../../../img/go_to_charge_meissa2.gif')
                            : require('../../../img/gif_is_charging3.gif')}
                    />
                </Display>

                <Display
                    style={{ width: '100%', height: '100%' }}
                    enable={chargeStore.getChargeStep() === 2}
                >
                    <Text
                        style={{
                            marginTop: 26,
                            textAlign: 'center',
                            color: '#ff713c',
                            fontSize: 19
                        }}
                    >
                        {I18n.t('automaticChargingFailed')}
                    </Text>
                    <Text
                        style={{
                            textAlign: 'center',
                            marginTop: 20,
                            color: '#ff713c',
                            fontSize: 13
                        }}
                    >
                        {chargeStore.isChargingWire() ? I18n.t('pushBackLocatePile') : I18n.t('pushBackChargingPile')}
                    </Text>

                    <Image
                        style={{
                            alignSelf: 'center',
                            width: '70%',
                            height: '70%'
                        }}
                        source={FeatureConfig.isMeissa2Product()
                            ? require('../../../img/push_to_charge_pile_meissa2.gif')
                            : require('../../../img/set_charge_start.gif')}
                    />
                </Display>

                <Display
                    style={{ width: '100%', height: '100%' }}
                    enable={chargeStore.getChargeStep() === 1}
                >
                    <Text
                        style={{
                            textAlign: 'center',
                            marginTop: 26,
                            color: 'white',
                            fontSize: 19
                        }}
                    >
                        {I18n.t('connectElectricalWire')}
                    </Text>
                    <Image
                        style={{
                            alignSelf: 'center',
                            width: 200,
                            height: 200
                        }}
                        source={FeatureConfig.isMeissa2Product()
                            ? require('../../../img/wire_charge_tips_meissa2.gif')
                            : require('../../../img/gif_is_naviok.gif')}
                    />
                </Display>
            </View>

        );
    };
}
