// Interface translations. Vocabulary meanings are localized separately from book data.
const rows = [
 ['Menu','Menu','菜单','Меню'],
 ['Purple–Yellow','Tím–Vàng','紫黄','Фиолетово-жёлтая'],
 ['Pink–Purple','Hồng–Tím','粉紫','Розово-фиолетовая'],
 ['Seoul','Seoul','首尔','Сеул'],
 ['Pause Seoul animation','Tạm dừng hiệu ứng Seoul','暂停首尔动画','Приостановить анимацию Сеула'],
 ['Resume Seoul animation','Tiếp tục hiệu ứng Seoul','继续首尔动画','Продолжить анимацию Сеула'],
['For SNU students','Dành cho sinh viên SNU','面向 SNU 学生','Для студентов SNU'],
['Your administrator can view your synced study progress.','Quản trị viên có thể xem tiến độ học tập đã đồng bộ của bạn.','管理员可以查看你已同步的学习进度。','Администратор может просматривать ваш синхронизированный учебный прогресс.'],
['Saved progress could not be read.','Không thể đọc tiến độ đã lưu.','无法读取已保存的进度。','Не удалось прочитать сохранённый прогресс.'],
["Students", "Học viên", "学生", "Студенты"],
["Student progress", "Tiến độ học viên", "学生进度", "Прогресс студентов"],
['No study activity yet.','Chưa có hoạt động học tập.','尚无学习记录。','Пока нет учебной активности.'],
['Each student shows only books they have practised.','Mỗi học viên chỉ hiển thị những sách đã luyện tập.','每位学生仅显示练习过的教材。','У каждого студента показаны только учебники, по которым он занимался.'],
["Administrator", "Quản trị viên", "管理员", "Администратор"],
["This page is available only to the administrator.", "Trang này chỉ dành cho quản trị viên.", "此页面仅供管理员使用。", "Эта страница доступна только администратору."],
["Latest synced progress only. Unsynced answers and guest activity are not shown.", "Chỉ hiển thị tiến độ đã đồng bộ. Không hiển thị câu trả lời chưa đồng bộ và hoạt động của khách.", "仅显示已同步进度，不包含未同步答案和访客活动。", "Показан только синхронизированный прогресс, без несохранённых в облаке ответов и активности гостей."],
["Progress uses published books and one correct answer after the last miss. Student device settings may use a different streak target.", "Tiến độ dựa trên sách đã phát hành và một câu trả lời đúng sau lần sai cuối. Cài đặt trên thiết bị học viên có thể yêu cầu số lần đúng khác.", "进度按已发布教材及最近一次答错后的一个正确答案计算。学生设备可能设置了不同的连续答对目标。", "Прогресс рассчитан по опубликованным учебникам и одному верному ответу после последней ошибки. На устройстве студента может быть другая цель серии."],
["Search student email", "Tìm email học viên", "搜索学生邮箱", "Поиск по email студента"],
["Book", "Sách", "教材", "Учебник"],
["Search", "Tìm kiếm", "搜索", "Поиск"],
["Refresh", "Làm mới", "刷新", "Обновить"],
["Last synced", "Đồng bộ lần cuối", "上次同步", "Последняя синхронизация"],
["No synced progress yet", "Chưa có tiến độ đồng bộ", "尚无同步进度", "Пока нет синхронизированного прогресса"],
["Accuracy", "Độ chính xác", "正确率", "Точность"],
["Chapter details", "Chi tiết chương", "章节详情", "По главам"],
["No students match this search.", "Không tìm thấy học viên phù hợp.", "没有匹配的学生。", "Студенты не найдены."],
["Previous", "Trước", "上一页", "Назад"],
["Next", "Tiếp", "下一页", "Далее"],
["Loading students…", "Đang tải học viên…", "正在加载学生…", "Загрузка студентов…"],
["Could not load students. Please try again.", "Không thể tải học viên. Vui lòng thử lại.", "无法加载学生，请重试。", "Не удалось загрузить студентов. Повторите попытку."],
["Pause leaves", "Tạm dừng lá rơi", "暂停落叶", "Приостановить листья"],
["Resume leaves", "Tiếp tục lá rơi", "继续落叶", "Продолжить листья"],
["Saved on this device. Auto-sync runs every 30 seconds.", "Đã lưu trên thiết bị này. Tự động đồng bộ mỗi 30 giây.", "已保存在此设备上。每30秒自动同步一次。", "Сохранено на этом устройстве. Автосинхронизация каждые 30 секунд."],
["Progress is saved on this device. Cloud sync will retry every 30 seconds.", "Tiến độ đã lưu trên thiết bị này. Sẽ thử đồng bộ lại mỗi 30 giây.", "进度已保存在此设备上。每30秒重试云同步。", "Прогресс сохранён на этом устройстве. Повторная попытка синхронизации каждые 30 секунд."],
["Could not sign in with this email. If you are new, choose Sign up first.", "Không thể đăng nhập bằng email này. Nếu bạn là người dùng mới, hãy chọn Đăng ký trước.", "无法使用此邮箱登录。如果你是新用户，请先选择注册。", "Не удалось войти с этим адресом. Если вы новый пользователь, сначала выберите регистрацию."],
["Too many email requests. Please wait a few minutes before trying again.", "Bạn đã yêu cầu gửi email quá nhiều lần. Vui lòng đợi vài phút rồi thử lại.", "邮件请求过多。请等待几分钟后重试。", "Слишком много запросов. Подождите несколько минут и попробуйте снова."],
['Study','Học tập','学习','Учиться'],['Import & backup','Nhập và sao lưu','导入与备份','Импорт и резервная копия'],['Settings','Cài đặt','设置','Настройки'],['Language','Ngôn ngữ','语言','Язык'],
['Your Korean study shelf','Tủ sách tiếng Hàn của bạn','你的韩语书架','Ваша полка корейского языка'],['A little practice.','Luyện tập một chút.','每天练习一点。','Немного практики.'],['A little more confidence.','Tự tin hơn một chút.','每天自信一点。','Больше уверенности.'],['Choose your books, find your focus, and keep going.','Chọn sách, chọn nội dung và tiếp tục học.','选择教材和重点，继续学习。','Выберите учебники и тему и продолжайте учиться.'],['Resume unfinished session','Tiếp tục buổi học','Продолжить занятие','Продолжить занятие'],
['01 · Choose your books','01 · Chọn sách','01 · 选择教材','01 · Выберите учебники'],['02 · Choose your practice','02 · Chọn cách luyện tập','02 · 选择练习','02 · Выберите практику'],['Coming soon','Sắp có','即将推出','Скоро'],['Units','Bài học','单元','Разделы'],['None checked = all units','Không chọn = tất cả bài','不勾选表示全部单元','Ничего не выбрано = все разделы'],
['Vocabulary difficulty','Độ khó từ vựng','词汇难度','Уровень словаря'],['Standard · opening-page vocabulary','Cơ bản · từ vựng trang đầu','标准 · 首页面词汇','Стандартный · слова начальной страницы'],['Hard · student book + workbook','Nâng cao · sách học + sách bài tập','进阶 · 学生用书 + 练习册','Сложный · учебник + рабочая тетрадь'],['Workbook page','Trang sách bài tập','练习册页码','Страница рабочей тетради'],['Student book page','Trang sách học','学生用书页码','Страница учебника'],['Vocabulary direction','Chiều luyện từ vựng','词汇方向','Направление перевода'],['Vocabulary mode','Chế độ từ vựng','词汇模式','Режим словаря'],['Multiple choice (4 options)','Trắc nghiệm (4 lựa chọn)','选择题（4个选项）','Выбор ответа (4 варианта)'],['Flashcards / self-mark','Thẻ từ / tự đánh giá','闪卡 / 自评','Карточки / самооценка'],['Typed answers','Nhập câu trả lời','输入答案','Ввод ответа'],['Mixed','Kết hợp','混合','Смешанный'],['Grammar length','Số câu ngữ pháp','语法题数','Число вопросов'],['Grammar pattern','Mẫu ngữ pháp','语法结构','Грамматическая конструкция'],['All patterns','Tất cả mẫu','全部结构','Все конструкции'],['All','Tất cả','全部','Все'],['Vocabulary Quiz','Kiểm tra từ vựng','词汇测验','Тест по лексике'],['Grammar Quiz','Kiểm tra ngữ pháp','语法测验','Тест по грамматике'],['Weak words','Từ cần ôn','薄弱词汇','Трудные слова'],
['Weak words: previously missed or flagged cards, ordered by lifetime miss rate. Flagged words also appear in your next vocabulary round.','Từ cần ôn: từ từng sai hoặc đã đánh dấu, xếp theo tỷ lệ sai. Từ đã đánh dấu cũng xuất hiện trong vòng tiếp theo.','薄弱词汇：答错或标记过的词，按累计错误率排序。标记词也会出现在下一轮练习中。','Трудные слова: ошибочные или отмеченные карточки по частоте ошибок. Отмеченные слова включаются в следующую тренировку.'],
['← Pause & return home','← Tạm dừng và về trang chủ','← 暂停并返回首页','← Пауза и на главную'],['Correct','Đúng','正确','Верно'],['Missed','Sai','错误','Ошибки'],['Remaining','Còn lại','剩余','Осталось'],['Check answer','Kiểm tra đáp án','检查答案','Проверить ответ'],['Your answer','Câu trả lời của bạn','你的答案','Ваш ответ'],['★ Practise this again','★ Ôn lại từ này','★ 再练一次','★ Повторить ещё'],['Show hint · Target grammar','Xem gợi ý · Ngữ pháp mục tiêu','显示提示 · 目标语法','Показать подсказку · Грамматика'],['Correct ✓','Đúng ✓','正确 ✓','Верно ✓'],['Keep practising — you’ll see this again.','Tiếp tục luyện tập — từ này sẽ xuất hiện lại.','继续练习——稍后会再次出现。','Продолжайте — этот вопрос повторится.'],['Continue →','Tiếp tục →','继续 →','Далее →'],['Got it ✓','Đã nhớ ✓','记住了 ✓','Знаю ✓'],['Missed ✗','Chưa nhớ ✗','没记住 ✗','Не знаю ✗'],
['Session complete','Đã hoàn thành','练习完成','Занятие завершено'],['Small steps, real progress.','Từng bước nhỏ, tiến bộ thật.','小步前进，真正进步。','Маленькие шаги, настоящий прогресс.'],['total cards','tổng số thẻ','张卡片','карточек всего'],['first-try accuracy','độ chính xác lần đầu','首次正确率','верно с первой попытки'],['all-attempt accuracy','độ chính xác tổng thể','总正确率','общая точность'],['Review list','Danh sách ôn tập','复习列表','Список повторения'],['Word / question','Từ / câu hỏi','词汇 / 问题','Слово / вопрос'],['Misses','Số lần sai','错误次数','Ошибки'],['No missed or flagged cards. Well done!','Không có từ sai hoặc đã đánh dấu. Giỏi lắm!','没有答错或标记的卡片。做得好！','Нет ошибок или отмеченных карточек. Отлично!'],['Practise missed words again','Ôn lại các từ sai','重练错词','Повторить ошибочные слова'],['Practise missed questions again','Làm lại các câu sai','重做错题','Повторить ошибочные вопросы'],['Practise everything again, including the ones I got right','Ôn lại tất cả, kể cả câu đúng','全部重练，包括答对的题','Повторить всё, включая верные ответы'],['Back to home','Về trang chủ','返回首页','На главную'],
['Make it yours','Theo cách của bạn','个性化设置','Настройте под себя'],['Study settings','Cài đặt học tập','学习设置','Настройки обучения'],['Correct streak needed (1–3)','Số lần đúng liên tiếp (1–3)','所需连续答对次数（1–3）','Верных ответов подряд (1–3)'],['Minimum cards before repeat','Số thẻ tối thiểu trước khi lặp lại','重复前最少卡片数','Минимум карточек до повтора'],['Maximum cards before repeat','Số thẻ tối đa trước khi lặp lại','重复前最多卡片数','Максимум карточек до повтора'],['Default direction','Chiều mặc định','默认方向','Направление по умолчанию'],['Default mode','Chế độ mặc định','默认模式','Режим по умолчанию'],['Self-mark','Tự đánh giá','自评','Самооценка'],['Typed','Nhập đáp án','输入','Ввод'],['Theme','Giao diện','主题','Тема'],['Follow system','Theo hệ thống','跟随系统','Как в системе'],['Light','Sáng','浅色','Светлая'],['Dark','Tối','深色','Тёмная'],['Save settings','Lưu cài đặt','保存设置','Сохранить настройки'],['Reset all progress','Xóa toàn bộ tiến độ','重置全部进度','Сбросить весь прогресс'],['Saved. New settings apply to your next session.','Đã lưu. Cài đặt mới áp dụng từ buổi sau.','已保存。新设置将在下一轮生效。','Сохранено. Настройки применятся в следующем занятии.'],['Minimum distance must not exceed maximum.','Khoảng cách tối thiểu không được lớn hơn tối đa.','最小间隔不能超过最大间隔。','Минимум не должен превышать максимум.'],['Progress reset.','Đã xóa tiến độ.','进度已重置。','Прогресс сброшен.'],
['Your own learning material','Tài liệu học của bạn','你自己的学习资料','Ваши учебные материалы'],['Target book','Sách đích','目标教材','Учебник'],['Paste book JSON','Dán JSON của sách','粘贴教材 JSON','Вставьте JSON учебника'],['Merge JSON','Nhập JSON','合并 JSON','Объединить JSON'],['Or upload vocabulary CSV','Hoặc tải lên CSV từ vựng','或上传词汇 CSV','Или загрузите CSV словаря'],['Keep a copy','Giữ một bản sao','保留副本','Сохраните копию'],['Export full backup','Xuất bản sao lưu đầy đủ','导出完整备份','Экспорт полной копии'],['Import backup','Nhập bản sao lưu','导入备份','Импорт копии'],['Imported successfully.','Đã nhập thành công.','导入成功。','Импорт выполнен.'],['Backup includes all loaded book content, imports, settings, and progress. Restoring replaces your saved data.','Bản sao lưu gồm nội dung sách, dữ liệu đã nhập, cài đặt và tiến độ. Khôi phục sẽ thay thế dữ liệu đã lưu.','备份包含教材、导入内容、设置和进度。恢复会替换已保存的数据。','Копия содержит учебники, импорт, настройки и прогресс. Восстановление заменяет сохранённые данные.'],['Unofficial personal study companion','Công cụ học cá nhân không chính thức','非官方个人学习工具','Неофициальный помощник для учёбы'],
['Enter: submit / next · 1–4: choose · Space: flip · J / ←: missed · K / →: got it','Enter: kiểm tra / tiếp · 1–4: chọn · Space: lật · J / ←: sai · K / →: đúng','Enter：提交 / 下一题 · 1–4：选择 · 空格：翻卡 · J / ←：未记住 · K / →：已记住','Enter: ответ / далее · 1–4: выбор · Пробел: переворот · J / ←: не знаю · K / →: знаю']
];
rows.push(
 ['Click or press Space to reveal','Nhấp hoặc nhấn Space để xem đáp án','点击或按空格显示答案','Нажмите или используйте пробел для ответа'],
 ['Choose the correct English meaning','Chọn nghĩa tiếng Anh đúng','选择正确的英语释义','Выберите верное значение на английском'],
 ['Choose the correct Korean word','Chọn từ tiếng Hàn đúng','选择正确的韩语词汇','Выберите верное корейское слово'],
 ['Cards completed','Số thẻ đã hoàn thành','已完成卡片','Завершённые карточки']
);
// Correct a native-language label separately for readability above.
rows.find(r=>r[0]==='Resume unfinished session')[2]='继续未完成的练习';
rows.push(
 ['Click or press Space to reveal','Nhấp hoặc nhấn Space để xem','点击或按空格显示','Нажмите или используйте пробел'],
 ['Choose the correct English meaning','Chọn nghĩa tiếng Anh đúng','选择正确的英语释义','Выберите верное значение на английском'],
 ['Choose the correct Korean word','Chọn từ tiếng Hàn đúng','选择正确的韩语词汇','Выберите верное корейское слово'],
 ['작은 연습, 큰 변화 · A little practice, every day.','작은 연습, 큰 변화 · Luyện tập một chút mỗi ngày.','작은 연습, 큰 변화 · 每天练习一点。','작은 연습, 큰 변화 · Немного практики каждый день.'],
 ['Columns: book, unit, ko, en, example. Book must match your selection. Matching IDs replace existing entries.','Các cột: book, unit, ko, en, example. Sách phải khớp lựa chọn. ID trùng sẽ thay thế mục cũ.','列：book、unit、ko、en、example。教材须与选择一致。相同 ID 会替换原有条目。','Столбцы: book, unit, ko, en, example. Учебник должен совпадать с выбранным. Совпадающие ID заменяют записи.']
);
rows.push(...[["Green", "Xanh lá", "绿色", "Зелёная"], ["Black", "Đen", "黑色", "Чёрная"], ["White", "Trắng", "白色", "Белая"], ["Autumn", "Mùa thu", "秋色", "Осенняя"], ["Level", "Cấp độ", "级别", "Уровень"], ["Book", "Sách", "教材", "Учебник"], ["Selected books", "Sách đã chọn", "已选教材", "Выбранные учебники"], ["Choose units", "Chọn bài học", "选择单元", "Выбрать разделы"], ["Optional", "Tùy chọn", "可选", "Необязательно"], ["All units", "Tất cả bài", "全部单元", "Все разделы"], ["Use all units", "Dùng tất cả bài", "使用全部单元", "Все разделы"], ["Selected units", "Bài đã chọn", "已选单元", "Выбранные разделы"], ["Easy", "Cơ bản", "基础", "Лёгкий"], ["Hard", "Nâng cao", "进阶", "Сложный"], ["Korean → English", "Tiếng Hàn → Tiếng Việt", "韩语 → 中文", "Корейский → Русский"], ["English → Korean", "Tiếng Việt → Tiếng Hàn", "中文 → 韩语", "Русский → Корейский"], ["Grammar", "Ngữ pháp", "语法", "Грамматика"], ["Easy vocabulary", "Từ vựng cơ bản", "基础词汇", "Лёгкая лексика"], ["Hard vocabulary", "Từ vựng nâng cao", "进阶词汇", "Сложная лексика"], ["questions mastered", "câu đã nắm vững", "题已掌握", "вопросов освоено"], ["words mastered", "từ đã nắm vững", "词已掌握", "слов освоено"], ["Selected books · all units", "Sách đã chọn · tất cả bài", "已选教材 · 全部单元", "Выбранные учебники · все разделы"], ["No book selected", "Chưa chọn sách", "未选择教材", "Учебник не выбран"]]);
rows.push(...[["Choose chapters", "Chọn chương", "选择章节", "Выбрать главы"], ["Chapter", "Chương", "章", "Глава"], ["All chapters", "Tất cả chương", "全部章节", "Все главы"], ["Use all chapters", "Dùng tất cả chương", "使用全部章节", "Все главы"], ["Selected chapters", "Chương đã chọn", "已选章节", "Выбранные главы"], ["Vocabulary", "Từ vựng", "词汇", "Лексика"], ["Select chapters for the main quiz buttons, or start a chapter directly below. Vocabulary uses the difficulty and direction selected in your practice settings.", "Chọn chương cho các nút kiểm tra chính hoặc bắt đầu ngay bên dưới. Từ vựng dùng độ khó và chiều đã chọn.", "选择章节后使用主测验按钮，或直接开始下面的章节。词汇使用已选难度和翻译方向。", "Выберите главы для основных тестов или начните главу ниже. Лексика использует выбранные сложность и направление."]]);
rows.push(['Sign in','Đăng nhập','登录','Войти'],['Sign up','Đăng ký','注册','Регистрация']);
rows.push(...[["Admin access only", "Chỉ dành cho quản trị viên", "仅限管理员", "Только для администратора"], ["Import and backup are available only to the administrator.", "Chỉ quản trị viên có thể nhập và sao lưu dữ liệu.", "导入和备份仅限管理员使用。", "Импорт и резервное копирование доступны только администратору."]]);
rows.push(
 ['Pause autumn animation','Tạm dừng hiệu ứng mùa thu','暂停秋日动画','Приостановить осеннюю анимацию'],
 ['Resume autumn animation','Tiếp tục hiệu ứng mùa thu','继续秋日动画','Продолжить осеннюю анимацию'],
 ['Sign in or create an account to study. Your progress saves to your account.','Đăng nhập hoặc tạo tài khoản để học. Tiến độ được lưu vào tài khoản của bạn.','登录或创建账户后即可学习，进度会保存到你的账户。','Войдите или создайте аккаунт для учёбы. Прогресс сохраняется в аккаунте.'],
 ['Sign-in is temporarily unavailable. Please try again later.','Tạm thời không thể đăng nhập. Vui lòng thử lại sau.','暂时无法登录，请稍后重试。','Вход временно недоступен. Повторите попытку позже.'],
 ['Sign-up is unavailable. Please contact the administrator.','Hiện không thể đăng ký. Vui lòng liên hệ quản trị viên.','暂时无法注册，请联系管理员。','Регистрация недоступна. Свяжитесь с администратором.'],
 ['We could not send your email link. The administrator needs to check email delivery.','Không thể gửi liên kết qua email. Quản trị viên cần kiểm tra dịch vụ gửi email.','无法发送邮件链接，管理员需要检查邮件服务。','Не удалось отправить ссылку. Администратору нужно проверить отправку почты.'],
 ['Email me a sign-in link','Gửi liên kết đăng nhập qua email','向我发送登录链接','Отправить ссылку для входа'],
 ['Welcome back.','Chào mừng trở lại.','欢迎回来。','С возвращением.'],
 ['Create your study account.','Tạo tài khoản học tập.','创建学习账户。','Создайте учебный аккаунт.'],
 ['Your study account','Tài khoản học tập của bạn','你的学习账户','Ваш учебный аккаунт'],
 ['This quiz' ,'Bài kiểm tra này','本次测验','Этот тест'],
 ['Book mastery','Mức nắm vững sách','教材掌握度','Освоение учебника'],
 ['completed','đã hoàn thành','已完成','завершено'],
 ['Quiz completion and book mastery measure different things.','Tiến độ bài kiểm tra và mức nắm vững sách đo hai điều khác nhau.','测验完成度与教材掌握度是不同的指标。','Завершение теста и освоение учебника — разные показатели.'],
 ['Translation unavailable for this card or its choices. English is shown.','Thẻ này hoặc các lựa chọn chưa có bản dịch. Hiển thị tiếng Anh.','此卡片或选项暂无翻译，显示英语。','Для этой карточки или вариантов нет перевода. Показан английский.'],
 ['KO → EN','KO → VI','KO → ZH','KO → RU'],['EN → KO','VI → KO','ZH → KO','RU → KO']
);
// Learn mode uses small word sets; study content stays in its source language.
rows.push(
 ["Learn", "Học", "学习", "Изучать"],
 ["Learn vocabulary", "Học từ vựng", "学习词汇", "Изучение слов"],
 ["Choose a chapter to learn", "Chọn chương để học", "选择要学习的章节", "Выберите главу для изучения"],
 ["Learn three words together, then practise only those words.", "Học ba từ cùng nhau, sau đó chỉ luyện tập những từ đó.", "每次学习三个词，然后只练习这些词。", "Изучите три слова вместе, затем потренируйтесь только с ними."],
 ["Each chapter uses as many sets as its word count needs.", "Số nhóm trong mỗi chương tùy thuộc vào số lượng từ.", "每章根据词汇数量划分学习组。", "Количество групп в главе зависит от количества слов."],
 ["No words match this selection. Choose another chapter or difficulty.", "Không có từ phù hợp. Hãy chọn chương hoặc độ khó khác.", "此选择下没有词汇，请选择其他章节或难度。", "Нет слов для выбранных параметров. Выберите другую главу или сложность."],
 ["words", "từ", "个词", "слов"],
 ["sets", "nhóm", "组", "групп"],
 ["Set", "Nhóm", "组", "Группа"],
 ["of", "trên", "/", "из"],
 ["words practised", "từ đã luyện tập", "个词已练习", "слов отработано"],
 ["Learn this set", "Học nhóm từ này", "学习这组词", "Изучить эту группу"],
 ["Study these words together, then practise only this set.", "Học những từ này cùng nhau, sau đó chỉ luyện tập nhóm này.", "一起学习这些词，然后只练习这一组。", "Изучите эти слова вместе, затем потренируйтесь только с этой группой."],
 ["Practise these words", "Luyện tập những từ này", "练习这些词", "Тренировать эти слова"],
 ["Practise this set", "Luyện tập nhóm từ này", "练习这组词", "Тренировать эту группу"],
 ["Words remaining in this set", "Số từ còn lại trong nhóm này", "本组剩余词汇", "Осталось слов в группе"],
 ["Set complete ✓", "Đã hoàn thành nhóm ✓", "本组已完成 ✓", "Группа завершена ✓"],
 ["You practised every word in this set.", "Bạn đã luyện tập tất cả từ trong nhóm này.", "你已练习本组的每个词。", "Вы отработали каждое слово в этой группе."],
 ["Learn next set", "Học nhóm tiếp theo", "学习下一组", "Изучить следующую группу"],
 ["Pause & return home", "Tạm dừng và về trang chủ", "暂停并返回首页", "Пауза и на главную"],
 ["Chapter complete ✓", "Đã hoàn thành chương ✓", "本章已完成 ✓", "Глава завершена ✓"],
 ["You practised every word in this chapter.", "Bạn đã luyện tập tất cả từ trong chương này.", "你已练习本章的每个词。", "Вы отработали каждое слово в этой главе."],
 ["sets completed", "nhóm đã hoàn thành", "组已完成", "групп завершено"],
 ["Learn this chapter again", "Học lại chương này", "重新学习本章", "Изучить эту главу снова"],
 ["Choose another chapter", "Chọn chương khác", "选择其他章节", "Выбрать другую главу"],
 ["← Back to home", "← Về trang chủ", "← 返回首页", "← На главную"],
 ["Type your answer.", "Nhập câu trả lời của bạn.", "请输入答案。", "Введите ответ."],
 ["Answer", "Đáp án", "答案", "Ответ"],
 ["Chapter learning progress", "Tiến độ học chương", "章节学习进度", "Прогресс изучения главы"]
);
// Saved vocabulary review folder.
rows.push(['Saved and practise-again words are separated by book.','Từ đã lưu và từ cần luyện lại được phân chia theo sách.','已保存和需要再次练习的单词按教材分开。','Сохранённые слова и слова для повторной практики разделены по учебникам.']);
rows.push(
 ["saved words","từ đã lưu","个已保存词汇","сохранённых слов"],
 ["Your saved words also remain in normal vocabulary practice.","Các từ đã lưu vẫn xuất hiện trong phần luyện tập từ vựng thông thường.","已保存的词汇也会继续出现在普通词汇练习中。","Сохранённые слова также остаются в обычной тренировке словаря."],
 ["Saved vocabulary", "Từ vựng đã lưu", "已保存词汇", "Сохранённые слова"],
 ["Save this vocab for review", "Lưu từ này để ôn tập", "保存此词以便复习", "Сохранить слово для повторения"],
 ["★ Save this vocab for review", "★ Lưu từ này để ôn tập", "★ 保存此词以便复习", "★ Сохранить слово для повторения"],
 ["★ Saved for review", "★ Đã lưu để ôn tập", "★ 已保存以便复习", "★ Сохранено для повторения"],
 ["Remove from review", "Xóa khỏi danh sách ôn tập", "从复习列表中移除", "Убрать из списка повторения"],
 ["Practise saved words", "Luyện tập từ đã lưu", "练习已保存词汇", "Тренировать сохранённые слова"],
 ["No saved vocabulary yet.", "Chưa có từ vựng đã lưu.", "尚未保存任何词汇。", "Пока нет сохранённых слов."],
 ["Save words with “Practise this again” or the save button in Learn mode.", "Lưu từ bằng nút “Ôn lại từ này” hoặc nút lưu trong chế độ Học.", "使用“再练一次”或学习模式中的保存按钮来保存词汇。", "Сохраняйте слова кнопкой «Повторить ещё» или кнопкой сохранения в режиме изучения."],
 ["Saved words stay here until you remove them.", "Các từ đã lưu sẽ ở đây cho đến khi bạn xóa chúng.", "已保存的词汇会保留在这里，直到你将其移除。", "Сохранённые слова остаются здесь, пока вы их не удалите."]
);
rows.push(
 ['Practise your SNU Korean textbooks, chapter by chapter.','Luyện tập giáo trình tiếng Hàn SNU theo từng chương.','按章节练习 SNU 韩语教材。','Занимайтесь по учебникам корейского SNU, глава за главой.'],
 ['All twelve books, 1A to 6B, with vocabulary and grammar from each chapter.','Đủ mười hai cuốn, từ 1A đến 6B, với từ vựng và ngữ pháp của từng chương.','全部十二册（1A 至 6B），包含每章的词汇和语法。','Все двенадцать учебников, от 1A до 6B, со словами и грамматикой каждой главы.'],
 ['Quizzes bring back the words you miss until you know them.','Bài kiểm tra lặp lại những từ bạn trả lời sai cho đến khi bạn thuộc.','测验会重复你答错的词，直到你记住为止。','Тесты возвращают слова, в которых вы ошиблись, пока вы их не запомните.'],
 ['Your progress is saved to your account and follows you between devices.','Tiến độ được lưu vào tài khoản và đồng bộ giữa các thiết bị của bạn.','进度会保存到你的账户，并在各设备之间同步。','Прогресс сохраняется в аккаунте и доступен на всех ваших устройствах.'],
 ['Sign in or sign up','Đăng nhập hoặc đăng ký','登录或注册','Вход или регистрация'],
 ['Enter your email and we will send you a sign-in link. No password is needed, and the same link creates your account if you are new.','Nhập email và chúng tôi sẽ gửi liên kết đăng nhập. Không cần mật khẩu; nếu bạn là người mới, liên kết này cũng tạo tài khoản cho bạn.','输入邮箱，我们会向你发送登录链接。无需密码；如果你是新用户，该链接也会为你创建账户。','Введите адрес почты, и мы отправим ссылку для входа. Пароль не нужен; если вы здесь впервые, эта же ссылка создаст аккаунт.'],
 ['Review due words','Ôn từ đến hạn','复习到期词汇','Повторить слова к сроку'],
 ['Review due words: words scheduled for today from your selected books and chapters, up to 30 at a time.','Ôn từ đến hạn: các từ cần ôn hôm nay trong sách và chương đã chọn, tối đa 30 từ mỗi lần.','复习到期单词：所选教材和章节中今天需要复习的单词，每次最多30个。','Повторение: слова на сегодня из выбранных учебников и глав, до 30 за раз.'],
 ['Due for review','Đến hạn ôn tập','到期复习','Пора повторить'],
 ['Combining progress from your other device…','Đang gộp tiến độ từ thiết bị khác của bạn…','正在合并你另一台设备上的进度…','Объединяем прогресс с другого устройства…']
);
rows.push(
 ['Next step','Bước tiếp theo','下一步','Следующий шаг'],
 ['Pick up where you left off','Tiếp tục phần đang học dở','从上次中断的地方继续','Продолжите с того места, где остановились'],
 ['Your unfinished session is saved on this device.','Phiên học dở của bạn được lưu trên thiết bị này.','未完成的练习已保存在此设备上。','Незавершённое занятие сохранено на этом устройстве.'],
 ['words are due for review','từ đã đến hạn ôn tập','个词到期待复习','слов пора повторить'],
 ['A short round keeps what you have learned.','Một lượt ôn ngắn giúp bạn nhớ những gì đã học.','短短一轮复习，帮你巩固已学内容。','Короткий подход поможет не забыть выученное.'],
 ['Learn a chapter','Học một chương','学习一章','Изучить главу'],
 ['Practice options','Tùy chọn luyện tập','练习选项','Параметры практики'],
 ['Cancel','Hủy','取消','Отмена'],
 ['Replace','Thay thế','替换','Заменить'],
 ['Could not load some books. Check your connection and try again.','Không thể tải một số sách. Hãy kiểm tra kết nối và thử lại.','部分教材无法加载。请检查网络连接后重试。','Не удалось загрузить некоторые учебники. Проверьте соединение и повторите попытку.']
);
rows.push(
 ['Multiple-choice answers','Câu trả lời trắc nghiệm','选择题作答方式','Ответы с выбором варианта'],
 ['Show image','Hiện hình ảnh','显示图片','Показать картинку'],['Hide image','Ẩn hình ảnh','隐藏图片','Скрыть картинку'],['Vocabulary pictures','Hình ảnh từ vựng','词汇图片','Картинки к словам'],['Show pictures','Hiện hình ảnh','显示图片','Показывать картинки'],['Hide until I tap Show image','Ẩn cho đến khi tôi chạm Hiện hình ảnh','隐藏，直到我点“显示图片”','Скрывать, пока не нажму «Показать картинку»'],
 ['Check as soon as I tap a choice','Chấm ngay khi tôi chạm vào một lựa chọn','点选后立即判分','Проверять сразу после выбора варианта'],
 ['Wait for the Check answer button','Chờ tôi bấm nút Kiểm tra đáp án','等我按下“检查答案”按钮','Ждать нажатия кнопки проверки']
);
rows.push(
 ['Try five sample words','Thử năm từ mẫu','试做五个示例词','Попробуйте пять слов'],
 ['No account is needed, and nothing is saved.','Không cần tài khoản và không có gì được lưu lại.','无需账户，也不会保存任何内容。','Аккаунт не нужен, и ничего не сохраняется.'],
 ['Start the sample','Bắt đầu bài mẫu','开始示例','Начать пробный тест'],
 ['Sample','Bài mẫu','示例','Пробный тест'],
 ['Not quite.','Chưa đúng.','不太对。','Не совсем.'],
 ['See your result','Xem kết quả','查看结果','Посмотреть результат'],
 ['in the sample','trong bài mẫu','（示例得分）','в пробном тесте'],
 ['Sign in above to study all twelve books and keep your progress.','Đăng nhập ở trên để học cả mười hai cuốn và lưu tiến độ.','在上方登录即可学习全部十二册教材并保存进度。','Войдите выше, чтобы заниматься по всем двенадцати учебникам и сохранять прогресс.'],
 ['Try the sample again','Làm lại bài mẫu','再试一次示例','Пройти пробный тест ещё раз']
);
rows.push(
 ['New words in sets of three','Từ mới theo từng nhóm ba từ','每组三个新词','Новые слова по три'],
 ['Test the words you have met','Kiểm tra những từ bạn đã gặp','测试你学过的词','Проверьте знакомые слова'],
 ['Practise each chapter’s patterns','Luyện các mẫu ngữ pháp của từng chương','练习每章的语法句型','Отработайте конструкции каждой главы']
);
const dictionaries=Object.fromEntries(['en','vi','zh','ru'].map((lang,i)=>[lang,Object.fromEntries(rows.map(r=>[r[0],r[i]]))]));
export function translateText(text,lang='en'){
 const trimmed=text.trim(),dict=dictionaries[lang]||dictionaries.en;
 if(dict[trimmed])return text.replace(trimmed,dict[trimmed]);
 if(lang==='en')return text;
 const bookProgress=trimmed.match(/^(\d+)% vocab mastered · (.*?) grammar accuracy$/);
 if(bookProgress){const [_,v,g]=bookProgress;return {vi:`${v}% từ đã nhớ · ${g} ngữ pháp đúng`,zh:`词汇掌握 ${v}% · 语法正确率 ${g}`,ru:`Освоено слов: ${v}% · Точность грамматики: ${g}`}[lang];}
 const practice=trimmed.match(/^(\w+) · (Standard vocabulary|Hard vocabulary|Grammar) practice$/);
 if(practice){const names={vi:['Từ vựng cơ bản','Từ vựng nâng cao','Ngữ pháp'],zh:['标准词汇','进阶词汇','语法'],ru:['Стандартный словарь','Сложный словарь','Грамматика']};return `${practice[1]} · ${names[lang][['Standard vocabulary','Hard vocabulary','Grammar'].indexOf(practice[2])]}`;}
 const grammarUnit=trimmed.match(/^Grammar · Unit (\d+)$/);
 if(grammarUnit)return {vi:`Ngữ pháp · Bài ${grammarUnit[1]}`,zh:`语法 · 单元 ${grammarUnit[1]}`,ru:`Грамматика · Раздел ${grammarUnit[1]}`}[lang];
 const progress=trimmed.match(/^(\d+)% vocab mastered · (.*) grammar accuracy$/);
 if(progress){const p={vi:`${progress[1]}% từ đã thuộc · ${progress[2]} độ chính xác ngữ pháp`,zh:`词汇掌握 ${progress[1]}% · 语法正确率 ${progress[2]}`,ru:`Освоено слов: ${progress[1]}% · Точность грамматики: ${progress[2]}`};return p[lang];}
 const count=trimmed.match(/^(\d+) words · (.*)$/);
 if(count){const hard=count[2].startsWith('Extra ');const labels={vi:[`${count[1]} từ · Chỉ từ vựng ở khung cuối trang đầu mỗi bài nhỏ.`,`${count[1]} từ · Chú thích từ vựng Hàn–Anh trong sách học và sách bài tập, gồm phần ôn tập.`],zh:[`${count[1]} 个词 · 仅每小节首页底部词汇框。`,`${count[1]} 个词 · 学生用书和练习册（含复习部分）底部的韩英词汇注释。`],ru:[`${count[1]} слов · Только нижний словарь начальной страницы подраздела.`,`${count[1]} слов · Корейско-английские сноски из учебника и рабочей тетради, включая повторение.`]};return labels[lang][hard?1:0];}
 return text;
}
export function currentLanguage(){return typeof document==='undefined'?'en':document.documentElement.lang||'en';}
let initialized=false;
export function initLanguage(){
 if(initialized)return;initialized=true;
 let language='en';try{const saved=localStorage.getItem('snu-interface-language');if(dictionaries[saved])language=saved;}catch{}
 const label=document.createElement('label');label.className='language-switch';label.innerHTML='<span>Language</span><select id="interface-language" aria-label="Language"><option value="en">English</option><option value="vi">Tiếng Việt</option><option value="zh">中文</option><option value="ru">Русский</option></select>';
 document.querySelector('.header-controls').prepend(label);const select=label.querySelector('select');select.value=language;
 const originals=new WeakMap();
 const excluded='[data-vocab-localized],.choices,#reveal,.flashcard span,[lang="ko"],.grammar-hint > div,textarea,script,style,#interface-language,.feedback p';
 function apply(){
  observer.disconnect();document.documentElement.lang=language;
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;
  while(node=walker.nextNode()){
   if(!node.parentElement||node.parentElement.closest(excluded)||!node.textContent.trim())continue;
   const prior=originals.get(node);let original=prior&&node.textContent===prior.translated?prior.original:node.textContent;
   const translated=translateText(original,language);originals.set(node,{original,translated});if(node.textContent!==translated)node.textContent=translated;
  }
  select.setAttribute('aria-label',dictionaries[language].Language);
  observer.observe(document.body,{subtree:true,childList:true,characterData:true});
 }
 const observer=new MutationObserver(apply);
 select.onchange=()=>{language=select.value;try{localStorage.setItem('snu-interface-language',language);}catch{}apply();document.dispatchEvent(new Event('study-language-change'));};
 apply();
}
