import { router } from 'expo-router';
import { View } from 'react-native';
import { OtpLogin } from '../../components/OtpLogin';
import { Button, Header, Screen, T } from '../../components/ui';
import { useStore } from '../../state/AppStore';
import { colors, space } from '../../theme';

export default function CoupleLogin() {
  const { signInCouple, wedding } = useStore();
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Header title="" onBack={() => router.back()} />
        <View style={{ gap: space.xs }}>
          <T variant="title">تسجيل دخول العرسان</T>
          <T color={colors.textMuted}>سجّلوا برقم الجوال أو البريد الإلكتروني، بدون كلمة مرور.</T>
        </View>
        <OtpLogin
          cta="دخول"
          onVerified={(contact) => {
            signInCouple('', contact);
            router.replace(wedding ? '/home' : '/auth/onboarding');
          }}
        />
        <Button title="أنا مقدم خدمة؟ الدخول من هنا" kind="ghost" onPress={() => router.replace('/auth/vendor-login')} />
      </Screen>
    </View>
  );
}
