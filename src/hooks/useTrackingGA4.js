import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';

const EVENT_NAMES = {
  VIEW: 'view',
  VIEW_CREATE: 'view_create',
  CLICK: 'click',
  COMPLETE: 'complete',
  SELECT: 'select',
  SELECT_STORE: 'select_store',
  EXPORT: 'export',
};

function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length < 2) return null;

  const base64Url = parts[1];
  try {
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = atob(padded);
    return JSON.parse(json);
  } catch (_) {
    return null;
  }
}

function getAgencyUserNameFromJwt() {
  try {
    const jwt = localStorage?.getItem('jwt') || '';
    const payload = decodeJwtPayload(jwt);
    if (!payload || typeof payload !== 'object') return null;
    const value =
      payload.agencyUserName ?? '';
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    const [localPart] = trimmed.split('@');
    const normalized = (localPart || '').trim();
    return normalized || null;
  } catch (_) {
    return null;
  }
}

function getUserProperties(user, extra = {}) {
  if (!user) return {};

  const props = Object.fromEntries(
    Object.entries({
      sme_id: String(user.sme_id ?? ''),
      is_sub_user: String(!!user.is_subuser),
      full_name: String(user.full_name ?? ''),
      agency_user_name: extra.agencyUserName ? String(extra.agencyUserName) : '',
    }).filter(([, v]) => v !== '' && v !== undefined && v !== null),
  );

  if (user.is_subuser) {
    props.sub_account_id = String(user.id ?? '');
    props.sub_user_name = String(user.full_name ?? '');
    props.sub_account_name = String(user.email ?? '');
  }

  return props;
}

function sendEvent(eventName, params) {
  console.log('sendEvent', eventName, params);
  if (!window.gtag) return;
  window.gtag('event', eventName, params);
}

let lastSyncedGaUserId = null;

function syncUserToGA(user) {
  if (!window.gtag || !user?.id) return;

  const userId = String(user.id);
  if (lastSyncedGaUserId === userId) return;
  lastSyncedGaUserId = userId;

  // 1. Set user_id đúng cách
  window.gtag('set', { user_id: userId });

  // 2. Set user_properties cho các field gắn với user
  const userProperties = getUserProperties(user, { agencyUserName: getAgencyUserNameFromJwt() });

  window.gtag('set', { user_properties: userProperties });
}

export default function useTrackingGA4(featureName) {
  const user = useSelector((state) => state.auth?.user);
  const location = useLocation();
  const agencyUserName = useMemo(() => getAgencyUserNameFromJwt(), [user?.id]);
  const lastSettledPageTitleRef = useRef(
    typeof document !== 'undefined' ? document.title || '' : '',
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') return;
    const rafId = window.requestAnimationFrame(() => {
      lastSettledPageTitleRef.current = typeof document !== 'undefined' ? document.title || '' : '';
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [location.pathname, location.search, location.hash]);

  // Sync user lên GA mỗi khi user thay đổi (login/logout)
  useEffect(() => {
    if (!window.gtag) return;

    // Logout hoặc user chưa sẵn sàng
    if (!user?.id) {
      lastSyncedGaUserId = null;
      window.gtag('set', { user_id: undefined, user_properties: {} });
      return;
    }

    syncUserToGA(user);
  }, [user?.id]);

  const buildParams = useCallback(
    (eventName, extra = {}) => {
      const { page_title: pageTitleOverride, ...rest } = extra;
      const pagePath = location.pathname || '/';
      const pageLocation =
        typeof window !== 'undefined'
          ? `${window.location.origin}${location.pathname || ''}${location.search || ''}${location.hash || ''}`
          : `${location.pathname || ''}${location.search || ''}${location.hash || ''}`;

      const resolvedPageTitle =
        pageTitleOverride ??
        (typeof document !== 'undefined'
          ? document.title || lastSettledPageTitleRef.current || ''
          : lastSettledPageTitleRef.current || '');

      return {
        feature_name: featureName,
        event_name: eventName,
        ...getUserProperties(user, { agencyUserName }),
        ...rest,
        page_path: pagePath,
        page_location: pageLocation,
        page_title: resolvedPageTitle,
      };
    },
    [featureName, user, agencyUserName, location.pathname, location.search, location.hash],
  );

  const trackView = useCallback(
    (extra) => sendEvent(EVENT_NAMES.VIEW, buildParams(EVENT_NAMES.VIEW, extra)),
    [buildParams],
  );

  const trackViewCreate = useCallback(
    (extra) => sendEvent(EVENT_NAMES.VIEW_CREATE, buildParams(EVENT_NAMES.VIEW_CREATE, extra)),
    [buildParams],
  );

  const trackClick = useCallback(
    (extra) => sendEvent(EVENT_NAMES.CLICK, buildParams(EVENT_NAMES.CLICK, extra)),
    [buildParams],
  );

  const trackComplete = useCallback(
    (extra) => sendEvent(EVENT_NAMES.COMPLETE, buildParams(EVENT_NAMES.COMPLETE, extra)),
    [buildParams],
  );

  const trackSelect = useCallback(
    (extra) => sendEvent(EVENT_NAMES.SELECT, buildParams(EVENT_NAMES.SELECT, extra)),
    [buildParams],
  );

  const trackSelectStore = useCallback(
    (extra) => sendEvent(EVENT_NAMES.SELECT_STORE, buildParams(EVENT_NAMES.SELECT_STORE, extra)),
    [buildParams],
  );

  const trackExport = useCallback(
    (extra) => sendEvent(EVENT_NAMES.EXPORT, buildParams(EVENT_NAMES.EXPORT, extra)),
    [buildParams],
  );

  const trackCustom = useCallback(
    (eventName, extra) => sendEvent(eventName, buildParams(eventName, extra)),
    [buildParams],
  );

  return {
    trackView,
    trackViewCreate,
    trackClick,
    trackComplete,
    trackCustom,
    trackSelect,
    trackSelectStore,
    trackExport,
  };
}