import axios from "axios";
import { useState, useEffect, useCallback, useRef } from "react";
import configs from "../../configs";
import { useAuthContext } from "../../store";
import { HttpsResponse } from "./typings";

const SERVER_IDLE_THRESHOLD_MS = 10000;

interface Options {
  lazy?: boolean;
  sendAuthToken?: boolean;
  payload?: any;
}

type Method = "get" | "delete" | "post" | "put" | "patch";

const api = axios.create({
  baseURL: configs.API_BASE_URL,
});

const useRequestLifecycle = () => {
  const [loading, setLoading] = useState(false);
  const [serverIdle, setServerIdle] = useState(false);
  const activeControllerRef = useRef<AbortController | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef(0);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const cancelActive = useCallback(() => {
    activeControllerRef.current?.abort();
    clearIdleTimer();
  }, [clearIdleTimer]);

  const startRequest = useCallback(() => {
    cancelActive();
    const controller = new AbortController();
    activeControllerRef.current = controller;
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setServerIdle(false);

    idleTimerRef.current = setTimeout(() => {
      if (requestId === requestIdRef.current) {
        setServerIdle(true);
      }
    }, SERVER_IDLE_THRESHOLD_MS);

    return { controller, requestId };
  }, [cancelActive]);

  const isCurrent = useCallback(
    (requestId: number) => requestId === requestIdRef.current,
    []
  );

  const finishRequest = useCallback(
    (requestId: number) => {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        setServerIdle(false);
        clearIdleTimer();
      }
    },
    [clearIdleTimer]
  );

  useEffect(() => cancelActive, [cancelActive]);

  return { loading, serverIdle, startRequest, isCurrent, finishRequest };
};

/* GET, DELETE */
export const useQuery = <T>(
  method: Method,
  path: string,
  options: Options = { lazy: false, sendAuthToken: true }
): HttpsResponse<T> => {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean | null>(null);
  const { authToken } = useAuthContext();
  const { loading, serverIdle, startRequest, isCurrent, finishRequest } =
    useRequestLifecycle();

  const execute = useCallback(async (pathOnExecution?: string) => {
    if (options.sendAuthToken && !authToken) {
      return;
    }

    setError("");
    setSuccess(null);
    const { controller, requestId } = startRequest();

    try {
      const response = await api[method]<T>(pathOnExecution ?? path, {
        headers: {
          ...(options.sendAuthToken && { "x-auth-token": authToken }),
        },
        signal: controller.signal,
      });

      if (!isCurrent(requestId)) {
        return;
      }

      if (response?.status === 200) {
        setSuccess(true);
      }
      setData(response.data);
    } catch (error: any) {
      if (axios.isCancel(error) || !isCurrent(requestId)) {
        return;
      }
      setSuccess(null);
      if (error?.response?.status === 403) window.dispatchEvent(new Event("role-access-denied"));
      setError(error?.response?.status === 403 ? "Access denied. Your permissions may have changed; checking your access." : error?.response?.data?.message ?? "Something went wrong");
    } finally {
      finishRequest(requestId);
    }
  }, []);

  useEffect(() => {
    if (!options?.lazy) {
      execute(path);
    }
  }, []);

  return { data, loading, error, execute, success, serverIdle };
};

/* POST, PATCH, PUT */
const useHttps = <T>(
  method: Method,
  path: string,
  options: Options = { lazy: false, sendAuthToken: true }
) => {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean | null>(null);
  const { authToken } = useAuthContext();
  const { loading, serverIdle, startRequest, isCurrent, finishRequest } =
    useRequestLifecycle();

  const execute = useCallback(
    async (pathOnExecution?: string, payloadOnExecution?: any) => {
      if (options.sendAuthToken && !authToken) {
        return;
      }

      setSuccess(null);
      setError("");
      setErrorKind("");
      const { controller, requestId } = startRequest();

      try {
        const response = await api[method]<T>(
          pathOnExecution || path,
          payloadOnExecution || options?.payload || {},
          {
            headers: {
              ...(options.sendAuthToken !== false &&
                authToken && { "x-auth-token": authToken }),
            },
            signal: controller.signal,
          }
        );

        if (!isCurrent(requestId)) {
          return;
        }

        if (response?.status === 200) {
          setSuccess(true);
        }

        setData(response.data);
      } catch (error: any) {
        if (axios.isCancel(error) || !isCurrent(requestId)) {
          return;
        }
        setSuccess(null);
        if (error?.response?.status === 403) window.dispatchEvent(new Event("role-access-denied"));
        setError(error?.response?.status === 403 ? "Access denied. Your permissions may have changed; checking your access." : error?.response?.data?.message ?? "Something went wrong!!");
        setErrorKind(error?.response?.data?.id ?? "");
      } finally {
        finishRequest(requestId);
      }
    },
    []
  );

  useEffect(() => {
    if (!options?.lazy) {
      execute(path, options?.payload);
    }
  }, []);

  return { data, loading, error, execute, success, serverIdle, errorKind };
};

export const useGet = <T>(
  path: string,
  options?: Options
): HttpsResponse<T> => {
  return useQuery("get", path, options);
};

export const usePost = <T>(
  path: string,
  options?: Options
): HttpsResponse<T> => {
  return useHttps("post", path, options);
};

export const usePut = <T>(
  path: string,
  options?: Options
): HttpsResponse<T> => {
  return useHttps("put", path, options);
};

export const useDelete = <T>(
  path: string,
  options?: Options
): HttpsResponse<T> => {
  return useQuery("delete", path, options);
};

export const usePatch = <T>(
  path: string,
  options?: Options
): HttpsResponse<T> => {
  return useHttps("patch", path, options);
};
