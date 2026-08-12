# 邮件模板指南

## 基本语法

使用Jinja2模板引擎:

### 变量替换
```html
尊敬的{{姓名}}，您好！
```

### 条件判断
```html
{% if VIP %}
<p class="vip-badge">尊享VIP服务</p>
{% endif %}
```

### 循环
```html
{% for item in 订单列表 %}
<tr>
  <td>{{item.商品名}}</td>
  <td>{{item.数量}}</td>
  <td>{{item.价格}}</td>
</tr>
{% endfor %}
```

### 格式化
```html
金额：{{ 金额|round(2) }}
日期：{{ 日期|default('待定') }}
```

## HTML邮件最佳实践

1. 使用内联CSS而非外部样式表
2. 使用table布局而非div
3. 图片使用绝对URL
4. 避免JavaScript
5. 字体使用Web安全字体

## 模板示例

```html
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2>{{标题}}</h2>
  <p>{{姓名}} 您好，</p>
  <p>{{正文}}</p>
  <hr>
  <p style="color: #999; font-size: 12px;">
    此邮件由系统自动发送，请勿回复。
  </p>
</body>
</html>
```
