import { useSearchParams } from 'react-router';
import { PageFooter } from '../../shared/components/PageFooter';
import { StatusChip } from '../../shared/components/StatusChip';
import editorial from '../../shared/styles/editorial.module.css';
import styles from './SystemPages.module.css';
import { ButtonLink } from '../../shared/components/Button';
import { PageFrame } from '../../shared/components/PageFrame';

interface AuthPageProps {
  mode: 'login' | 'register';
}

function safeReturnTo(raw: string | null): string {
  if (!raw) return '/me';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/me';
  return raw.slice(0, 120);
}

export function AuthPage({ mode }: AuthPageProps) {
  const [searchParams] = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get('returnTo'));
  const isLogin = mode === 'login';

  return (
    <PageFrame>
        <div className={styles.authGrid}>
          <div>
            <p className="eyebrow">{isLogin ? 'ATLAS · G05 / IDENTITY' : 'ATLAS · G06 / IDENTITY'}</p>
            <h1 id="page-title" className={editorial.heroTitle}>
              {isLogin ? '欢迎回到图集。' : '从一张自己的图集开始。'}
            </h1>
            <p className={editorial.heroLede}>
              {isLogin
                ? '登录之后，你可以回到收藏集、保存路线与笔记，并继续维护自己的虚拟展馆。身份系统仍在后续任务中，本页先把入口、返回路径与安全边界讲清楚。'
                : '注册会用于保存你的收藏、路线、笔记与虚拟展馆。在真实注册流程接入前，这里不会用一组看似可用的输入框制造已经能够开户的错觉。'}
            </p>
            <div className={editorial.heroActions}>
              <ButtonLink to="/" variant="ghost">
                先以访客身份浏览
              </ButtonLink>
              <ButtonLink to={isLogin ? '/register' : '/login'} variant="ghost">
                {isLogin ? '查看注册入口' : '查看登录入口'}
              </ButtonLink>
            </div>
          </div>

          <aside className={styles.authAsideCard} aria-labelledby="auth-shell-title">
            <StatusChip tone="pending">身份系统待接入 · Shell Only</StatusChip>
            <h2 id="auth-shell-title">{isLogin ? '登录入口壳层已就绪' : '注册入口壳层已就绪'}</h2>
            <p>
              账户、会话、找回密码与角色权限都不在当前阶段。本页只保留路由、返回路径校验与清晰说明，不包含可用表单、第三方登录或提交动作。
            </p>

            <div className={styles.authReturn}>
              计划返回路径：<strong>{returnTo}</strong>
              <br />
              仅接受站内以 / 开头且不以 // 开头的相对路径，其余值回退到 /me。
            </div>

            <div className={styles.authAsideActions}>
              <ButtonLink to="/" variant="primary">
                回到地球画布
              </ButtonLink>
              <ButtonLink to="/about" variant="ghost">
                了解当前壳层
              </ButtonLink>
            </div>

            <p className={styles.authNote}>
              安全边界：不提供虚假的账号密码输入框，不收集任何凭据，也不在页面中展示任何内部标识或敏感信息。
            </p>
          </aside>
        </div>

        <PageFooter />
      </PageFrame>
  );
}

export function LoginPage() {
  return <AuthPage mode="login" />;
}

export function RegisterPage() {
  return <AuthPage mode="register" />;
}
