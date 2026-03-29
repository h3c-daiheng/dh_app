# 云数据库安全规则配置

以下安全规则需在微信云开发控制台中手动配置。

路径：云开发控制台 → 数据库 → 选择集合 → 权限设置

## users 集合

```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

## check_records 集合

```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

## medications 集合

```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

## reminders 集合

```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

## indicators 集合

```json
{
  "read": true,
  "write": false
}
```

说明：indicators 为系统预设的标准指标库，所有用户只读，管理员通过云开发控制台维护。
