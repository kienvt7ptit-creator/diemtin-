/* Khung tham khảo Canva; quiz do Agent Đào tạo biên soạn, dữ liệu luyện tập. */
window.SALES_DEMO = {
  "schema_version": "1.0",
  "course_id": "bds-7-ngay-demo-v1",
  "project_id": null,
  "title": "7 Ngày Biết Nghề · Sales BĐS",
  "is_demo": true,
  "source_documents": [
    {
      "id": "canva-7ngay",
      "title": "Khung chương trình 7 Ngày Biết Nghề · Vùng KD 08 · Đào Duy Kiên",
      "url": "https://www.canva.com/design/DAHCzwAncgo/6L0TsK_ag6J1eJsS8qbvtg/edit",
      "effective_date": null
    },
    {
      "id": "bien-soan-mvp",
      "title": "Tình huống luyện tập do Agent Đào tạo biên soạn; không phải dữ liệu dự án",
      "url": null,
      "effective_date": "2026-10-08"
    }
  ],
  "publishing": {
    "status": "draft",
    "platforms": [],
    "approved_by_user": false
  },
  "lessons": [
    {
      "lesson_id": "day-1",
      "title": "Nhập môn nghề BĐS",
      "level": "basic",
      "objective": "Phân biệt nhu cầu của khách, dữ kiện và giả định trước khi tư vấn.",
      "summary": "Nghề tư vấn BĐS cần kiến thức, kỹ năng và thái độ học hỏi. Bắt đầu bằng mục đích tìm hiểu của khách, sau đó chuẩn bị tài liệu phù hợp. Tách dữ kiện đã kiểm tra khỏi nhận định cá nhân. Thông tin về giá, điều kiện giao dịch và sản phẩm cần có nguồn và ngày hiệu lực; phần thị trường trong slide cũ không tự trở thành dữ liệu hiện hành.",
      "video": {
        "status": "pending",
        "url": null,
        "caption_url": null,
        "aspect_ratio": "9:16"
      },
      "quiz": [
        {
          "question_id": "day-1-q1",
          "prompt": "Khách mới tìm hiểu BĐS. Câu hỏi nào giúp bạn xác định mục đích?",
          "choices": [
            {
              "id": "A",
              "text": "Anh/chị thích căn đắt nhất không?"
            },
            {
              "id": "B",
              "text": "Anh/chị đang tìm nơi ở hay có mục tiêu khác; điều gì quan trọng nhất?"
            },
            {
              "id": "C",
              "text": "Em chọn căn luôn cho anh/chị nhé?"
            },
            {
              "id": "D",
              "text": "Chắc anh/chị mua để đầu tư?"
            }
          ],
          "correct_choice_id": "B",
          "explanation": "Hỏi mục đích và ưu tiên giúp khách tự mô tả nhu cầu. Không suy đoán động cơ từ nghề nghiệp hoặc bề ngoài.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-1-q2",
          "prompt": "Trong slide cũ có câu “xu hướng hiện tại”. Trước khi dùng để tư vấn hôm nay, bạn cần làm gì?",
          "choices": [
            {
              "id": "A",
              "text": "Đọc nguyên văn vì slide đã có sẵn"
            },
            {
              "id": "B",
              "text": "Biến thành cam kết tăng giá"
            },
            {
              "id": "C",
              "text": "Kiểm tra nguồn, thời điểm và phạm vi áp dụng bằng dữ liệu cập nhật"
            },
            {
              "id": "D",
              "text": "Bỏ ngày tháng để khách không hỏi"
            }
          ],
          "correct_choice_id": "C",
          "explanation": "Nhận định có yếu tố thời gian phải được kiểm tra lại. Bản MVP không xác nhận các nhận định thị trường trong slide là còn đúng.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-1-q3",
          "prompt": "Khách hỏi thông tin bạn chưa có căn cứ. Bạn chọn cách nào?",
          "choices": [
            {
              "id": "A",
              "text": "Ước đoán để trả lời nhanh"
            },
            {
              "id": "B",
              "text": "Hỏi khách muốn nghe câu trả lời nào"
            },
            {
              "id": "C",
              "text": "Dùng thông tin dự án khác"
            },
            {
              "id": "D",
              "text": "Nêu rõ chưa xác minh và hẹn phản hồi sau khi kiểm tra nguồn"
            }
          ],
          "correct_choice_id": "D",
          "explanation": "Tư vấn có trách nhiệm là biết giới hạn thông tin và phản hồi có căn cứ, không lấp chỗ trống bằng giả định.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-1-q4",
          "prompt": "Kế hoạch học nghề nào thực tế nhất?",
          "choices": [
            {
              "id": "A",
              "text": "Học kiến thức, luyện tình huống và nhận phản hồi từ người hướng dẫn"
            },
            {
              "id": "B",
              "text": "Chỉ thuộc bảng giá"
            },
            {
              "id": "C",
              "text": "Chỉ gọi nhiều mà không xem lại cách trao đổi"
            },
            {
              "id": "D",
              "text": "Chỉ học lời chốt giao dịch"
            }
          ],
          "correct_choice_id": "A",
          "explanation": "Khung đào tạo nhấn mạnh kiến thức, kỹ năng và thái độ. Luyện tập có phản hồi giúp chuyển kiến thức thành hành vi.",
          "source_ref": "bien-soan-mvp"
        }
      ],
      "day": 1,
      "content_source_ref": "canva-7ngay"
    },
    {
      "lesson_id": "day-2",
      "title": "Nắm quy trình bán hàng",
      "level": "basic",
      "objective": "Nhận biết bảy bước và chuẩn bị cho từng lần chuyển bước.",
      "summary": "Khung tham khảo gồm: chuẩn bị → tìm khách phù hợp → tư vấn và hẹn gặp → gặp khách/xem dự án → xử lý băn khoăn → thống nhất giao dịch → chăm sóc sau bán. Đây là khung làm việc; khách có thể cần quay lại bước trước. Mỗi bước nên có thông tin đầu vào, việc cần làm và bước tiếp theo được xác nhận.",
      "video": {
        "status": "pending",
        "url": null,
        "caption_url": null,
        "aspect_ratio": "9:16"
      },
      "quiz": [
        {
          "question_id": "day-2-q1",
          "prompt": "Theo khung 7 bước, việc nào cần làm trước khi chủ động tư vấn?",
          "choices": [
            {
              "id": "A",
              "text": "Chốt căn trước"
            },
            {
              "id": "B",
              "text": "Hứa mọi chính sách để tạo quan tâm"
            },
            {
              "id": "C",
              "text": "Chuẩn bị kiến thức, tài liệu và xác định nhóm khách phù hợp"
            },
            {
              "id": "D",
              "text": "Gửi ngẫu nhiên tất cả dự án"
            }
          ],
          "correct_choice_id": "C",
          "explanation": "Chuẩn bị là bước đầu trong khung tham khảo. Tài liệu phù hợp giúp cuộc trao đổi có căn cứ và đúng nhu cầu.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-2-q2",
          "prompt": "Sau khi nghe khách trình bày, câu nào thể hiện lắng nghe chủ động?",
          "choices": [
            {
              "id": "A",
              "text": "Em hiểu rồi, sản phẩm nào cũng hợp"
            },
            {
              "id": "B",
              "text": "Anh/chị cứ tin em"
            },
            {
              "id": "C",
              "text": "Vấn đề này không đáng lo"
            },
            {
              "id": "D",
              "text": "Em nghe ưu tiên của anh/chị là dễ sử dụng và hỗ trợ nhanh; em hiểu đúng không?"
            }
          ],
          "correct_choice_id": "D",
          "explanation": "Tóm tắt và xin xác nhận giúp phát hiện hiểu nhầm, đồng thời để khách bổ sung ưu tiên còn thiếu.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-2-q3",
          "prompt": "Đâu là bước tiếp theo đủ rõ sau cuộc tư vấn?",
          "choices": [
            {
              "id": "A",
              "text": "Có gì liên hệ sau"
            },
            {
              "id": "B",
              "text": "Em sẽ gửi nhiều tài liệu"
            },
            {
              "id": "C",
              "text": "Hôm nào mình trao đổi tiếp"
            },
            {
              "id": "D",
              "text": "Hai bên thống nhất thứ Ba 10 giờ thử quy trình A cùng người sử dụng"
            }
          ],
          "correct_choice_id": "D",
          "explanation": "Một bước tiếp theo tốt nêu rõ việc cần làm, người tham gia và thời điểm đã thống nhất.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-2-q4",
          "prompt": "Sau khi khách thống nhất giao dịch, quy trình sales đã kết thúc chưa?",
          "choices": [
            {
              "id": "A",
              "text": "Rồi, chỉ cần ghi doanh số"
            },
            {
              "id": "B",
              "text": "Chưa; cần bàn giao và chăm sóc sau bán theo trách nhiệm đã thống nhất"
            },
            {
              "id": "C",
              "text": "Rồi, đội khác tự tìm thông tin"
            },
            {
              "id": "D",
              "text": "Chỉ liên hệ lại khi cần giới thiệu khách mới"
            }
          ],
          "correct_choice_id": "B",
          "explanation": "Chăm sóc sau bán là bước thứ bảy trong khung. Việc bàn giao và theo sát giúp giữ liền mạch thông tin đã cam kết.",
          "source_ref": "bien-soan-mvp"
        }
      ],
      "day": 2,
      "content_source_ref": "canva-7ngay"
    },
    {
      "lesson_id": "day-3",
      "title": "Chuẩn bị hồ sơ sản phẩm",
      "level": "intermediate",
      "objective": "Biết cần nạp những nguồn nào trước khi học thông tin một dự án cụ thể.",
      "summary": "Phần kiến thức dự án đang chờ dữ liệu mới. Cần tài liệu giới thiệu, bảng giá có ngày hiệu lực, chính sách đã duyệt, FAQ và quy trình tư vấn. Với mỗi nội dung, lưu tên nguồn, phiên bản, người phụ trách và điểm còn chưa xác minh. Bài này chỉ luyện cách kiểm tra tài liệu, không xác nhận giá hay điều kiện của bất kỳ dự án nào.",
      "video": {
        "status": "pending",
        "url": null,
        "caption_url": null,
        "aspect_ratio": "9:16"
      },
      "quiz": [
        {
          "question_id": "day-3-q1",
          "prompt": "Bộ tài liệu sản phẩm nên được chuẩn bị như thế nào?",
          "choices": [
            {
              "id": "A",
              "text": "Chỉ có tên dự án"
            },
            {
              "id": "B",
              "text": "Gom thông tin từ tin nhắn và bỏ nguồn"
            },
            {
              "id": "C",
              "text": "Có nguồn, phiên bản/ngày hiệu lực và đầu mối xác nhận"
            },
            {
              "id": "D",
              "text": "Dùng bảng giá lâu nhất vì dễ nhớ"
            }
          ],
          "correct_choice_id": "C",
          "explanation": "Nguồn và thời điểm giúp người học biết đang dựa vào tài liệu nào và cần xác minh ở đâu.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-3-q2",
          "prompt": "Khách hỏi về một tính năng bạn chưa xác minh. Cách trả lời tốt nhất?",
          "choices": [
            {
              "id": "A",
              "text": "Nói có để giữ hứng thú"
            },
            {
              "id": "B",
              "text": "Nêu rõ cần kiểm tra, xác nhận người phụ trách và thời điểm phản hồi"
            },
            {
              "id": "C",
              "text": "Né câu hỏi rồi đổi chủ đề"
            },
            {
              "id": "D",
              "text": "Hứa đội kỹ thuật sẽ làm ngay"
            }
          ],
          "correct_choice_id": "B",
          "explanation": "Minh bạch phần chưa biết và thống nhất thời điểm trả lời giúp bảo vệ niềm tin, tránh cam kết ngoài căn cứ.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-3-q3",
          "prompt": "Hai bảng giá cho cùng sản phẩm khác nhau. Bạn nên làm gì?",
          "choices": [
            {
              "id": "A",
              "text": "Chọn giá thấp hơn để thu hút"
            },
            {
              "id": "B",
              "text": "Chọn giá cao hơn để an toàn"
            },
            {
              "id": "C",
              "text": "Lấy trung bình hai giá"
            },
            {
              "id": "D",
              "text": "Đối chiếu phiên bản, ngày hiệu lực và xác nhận với đầu mối trước khi báo khách"
            }
          ],
          "correct_choice_id": "D",
          "explanation": "Mâu thuẫn giữa nguồn cần được giải quyết, không thể lấy trung bình hoặc chọn con số thuận lợi.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-3-q4",
          "prompt": "Hiện chưa có tài liệu dự án trong app. Điều gì được phép xem là kiến thức đã học?",
          "choices": [
            {
              "id": "A",
              "text": "Kỹ năng kiểm tra nguồn; thông tin dự án vẫn chờ nạp và xác minh"
            },
            {
              "id": "B",
              "text": "Giá bán của các dự án có tên trong slide"
            },
            {
              "id": "C",
              "text": "Lợi nhuận dự kiến từ lời giới thiệu"
            },
            {
              "id": "D",
              "text": "Mọi chính sách trong tài liệu cũ"
            }
          ],
          "correct_choice_id": "A",
          "explanation": "Bài học này là nội dung luyện tập. Hoàn thành bài không đồng nghĩa đã nắm sản phẩm chưa được cung cấp.",
          "source_ref": "bien-soan-mvp"
        }
      ],
      "day": 3,
      "project_pending": true,
      "content_source_ref": "canva-7ngay"
    },
    {
      "lesson_id": "day-4",
      "title": "Tư vấn, hẹn gặp & gỡ băn khoăn",
      "level": "intermediate",
      "objective": "Đặt câu hỏi mở, lắng nghe và làm rõ phản đối trước khi phản hồi.",
      "summary": "Trong cuộc gọi đầu tiên, làm rõ mục đích trao đổi và ưu tiên của khách. Tóm tắt điều đã nghe, xin xác nhận rồi đề xuất bước tiếp theo phù hợp. Khi có băn khoăn, hỏi nguyên nhân và phản hồi chân thành bằng thông tin đã kiểm tra. Ghi nhận kênh và thời gian liên hệ mà khách lựa chọn.",
      "video": {
        "status": "pending",
        "url": null,
        "caption_url": null,
        "aspect_ratio": "9:16"
      },
      "quiz": [
        {
          "question_id": "day-4-q1",
          "prompt": "Khách nói: “Tôi muốn tiết kiệm thời gian.” Bước tiếp theo phù hợp là gì?",
          "choices": [
            {
              "id": "A",
              "text": "Khẳng định sản phẩm chắc chắn giúp tiết kiệm một nửa thời gian"
            },
            {
              "id": "B",
              "text": "Báo giá ngay"
            },
            {
              "id": "C",
              "text": "Hỏi công việc nào đang tốn thời gian và họ muốn cải thiện điều gì"
            },
            {
              "id": "D",
              "text": "Chuyển sang nói về khuyến mãi"
            }
          ],
          "correct_choice_id": "C",
          "explanation": "Cần làm rõ công việc và kết quả mong muốn trước khi liên hệ với giải pháp. Không tự hứa mức cải thiện chưa có căn cứ.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-4-q2",
          "prompt": "Khách nói “Giá cao quá”. Phản hồi đầu tiên phù hợp nhất?",
          "choices": [
            {
              "id": "A",
              "text": "Giảm giá ngay 30%"
            },
            {
              "id": "B",
              "text": "Nói đối thủ chắc chắn kém hơn"
            },
            {
              "id": "C",
              "text": "Hỏi mức giá đang vượt ngân sách hay giá trị kỳ vọng của khách"
            },
            {
              "id": "D",
              "text": "Tranh luận rằng giá không cao"
            }
          ],
          "correct_choice_id": "C",
          "explanation": "Cùng một phản đối có nhiều nguyên nhân. Cần phân biệt vấn đề ngân sách và giá trị trước khi chọn cách xử lý.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-4-q3",
          "prompt": "Khách cần suy nghĩ thêm. Bạn nên nói gì?",
          "choices": [
            {
              "id": "A",
              "text": "Nếu không mua hôm nay sẽ hối hận"
            },
            {
              "id": "B",
              "text": "Anh/chị muốn làm rõ thêm điểm nào trước khi quyết định?"
            },
            {
              "id": "C",
              "text": "Em chốt đơn giúp anh/chị trước"
            },
            {
              "id": "D",
              "text": "Vậy anh/chị không quan tâm"
            }
          ],
          "correct_choice_id": "B",
          "explanation": "Câu hỏi trung lập giúp tìm khoảng trống thông tin và hỗ trợ quyết định mà không gây áp lực.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-4-q4",
          "prompt": "Khách yêu cầu ngừng nhận thông tin. Bạn nên làm gì?",
          "choices": [
            {
              "id": "A",
              "text": "Xác nhận và ghi nhận yêu cầu ngừng liên hệ trong quy trình của đội"
            },
            {
              "id": "B",
              "text": "Tiếp tục nhắn vì họ có thể đổi ý"
            },
            {
              "id": "C",
              "text": "Dùng số điện thoại khác"
            },
            {
              "id": "D",
              "text": "Nhờ đồng nghiệp gửi cùng nội dung"
            }
          ],
          "correct_choice_id": "A",
          "explanation": "Tôn trọng lựa chọn của khách và phối hợp nội bộ để thực hiện yêu cầu. Không vòng qua yêu cầu bằng người hoặc kênh khác.",
          "source_ref": "bien-soan-mvp"
        }
      ],
      "day": 4,
      "content_source_ref": "canva-7ngay"
    },
    {
      "lesson_id": "day-5",
      "title": "Tiếp khách & dẫn xem dự án",
      "level": "intermediate",
      "objective": "Chuẩn bị lịch xem theo nhu cầu và ghi lại câu hỏi cần xác minh.",
      "summary": "Xác nhận khách đã đến dự án hay chưa, nhu cầu chính, người tham gia và thời gian phù hợp. Chuẩn bị lịch trình, điểm gặp, tài liệu hiện hành và phương án khi lịch thay đổi. Tham khảo trình tự thực địa → sa bàn → căn mẫu → trao đổi; điều chỉnh theo điều kiện thực tế và ưu tiên của khách. Sau buổi xem, ghi nhận điểm phù hợp và câu hỏi còn mở.",
      "video": {
        "status": "pending",
        "url": null,
        "caption_url": null,
        "aspect_ratio": "9:16"
      },
      "quiz": [
        {
          "question_id": "day-5-q1",
          "prompt": "Trước buổi xem dự án, bạn nên xác nhận thông tin nào?",
          "choices": [
            {
              "id": "A",
              "text": "Chỉ số điện thoại"
            },
            {
              "id": "B",
              "text": "Ép khách chọn căn trước"
            },
            {
              "id": "C",
              "text": "Để khách tự tìm điểm gặp"
            },
            {
              "id": "D",
              "text": "Nhu cầu, người tham gia, giờ/địa điểm và việc khách muốn kiểm tra"
            }
          ],
          "correct_choice_id": "D",
          "explanation": "Chuẩn bị theo mục tiêu giúp buổi xem có ích, giảm việc bỏ sót người tham gia hoặc câu hỏi quan trọng.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-5-q2",
          "prompt": "Khách đã xem dự án hai lần và chỉ còn một băn khoăn. Bạn nên làm gì?",
          "choices": [
            {
              "id": "A",
              "text": "Đi lại toàn bộ lịch trình bắt buộc"
            },
            {
              "id": "B",
              "text": "Xác nhận băn khoăn và tập trung phần cần kiểm tra"
            },
            {
              "id": "C",
              "text": "Bỏ qua vì khách đã biết"
            },
            {
              "id": "D",
              "text": "Tăng áp lực để chốt ngay"
            }
          ],
          "correct_choice_id": "B",
          "explanation": "Lịch trình cần phục vụ việc khách đang cần giải quyết. Không nhất thiết lặp lại mọi điểm đã xem.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-5-q3",
          "prompt": "Một khu vực dự định tham quan đột ngột không thể vào. Bạn nên xử lý thế nào?",
          "choices": [
            {
              "id": "A",
              "text": "Tự dẫn khách vào"
            },
            {
              "id": "B",
              "text": "Nói đã xem đủ dù chưa xem"
            },
            {
              "id": "C",
              "text": "Thông báo rõ, dùng phương án thay thế được phép và hẹn kiểm tra phần còn thiếu"
            },
            {
              "id": "D",
              "text": "Dùng hình minh họa rồi nói là hiện trạng"
            }
          ],
          "correct_choice_id": "C",
          "explanation": "Cần minh bạch giới hạn của buổi xem. Phương án thay thế phải được phân biệt với quan sát thực tế.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-5-q4",
          "prompt": "Cuối buổi xem, câu nào phù hợp?",
          "choices": [
            {
              "id": "A",
              "text": "Điểm nào đáp ứng mong muốn của anh/chị, và điều gì mình cần kiểm tra thêm?"
            },
            {
              "id": "B",
              "text": "Anh/chị đã đến đây thì phải mua"
            },
            {
              "id": "C",
              "text": "Em coi như anh/chị đã đồng ý"
            },
            {
              "id": "D",
              "text": "Tất cả đều hoàn hảo nên không cần hỏi nữa"
            }
          ],
          "correct_choice_id": "A",
          "explanation": "Tóm tắt cảm nhận và khoảng trống giúp xác định bước tiếp theo dựa trên phản hồi thực của khách.",
          "source_ref": "bien-soan-mvp"
        }
      ],
      "day": 5,
      "content_source_ref": "canva-7ngay"
    },
    {
      "lesson_id": "day-6",
      "title": "Thống nhất giao dịch",
      "level": "advanced",
      "objective": "Xác nhận phạm vi, điều kiện và trách nhiệm trước khi chuyển giao.",
      "summary": "Chốt giao dịch cần dựa trên sự hiểu rõ và tự nguyện của khách. Làm rõ người quyết định, các điều kiện còn mở và phần cần phê duyệt. Không cam kết vượt thẩm quyền; không dùng khan hiếm hoặc lợi ích chưa kiểm chứng để gây áp lực. Nội dung pháp lý, thanh toán và hợp đồng cụ thể chỉ học sau khi có hồ sơ được xác nhận.",
      "video": {
        "status": "pending",
        "url": null,
        "caption_url": null,
        "aspect_ratio": "9:16"
      },
      "quiz": [
        {
          "question_id": "day-6-q1",
          "prompt": "Khách yêu cầu giảm giá vượt thẩm quyền của bạn. Bạn nên làm gì?",
          "choices": [
            {
              "id": "A",
              "text": "Đồng ý trước rồi xử lý sau"
            },
            {
              "id": "B",
              "text": "Tự sửa báo giá của công ty"
            },
            {
              "id": "C",
              "text": "Làm rõ điều kiện, trình người có thẩm quyền và báo rõ đang chờ duyệt"
            },
            {
              "id": "D",
              "text": "Từ chối trao đổi thêm"
            }
          ],
          "correct_choice_id": "C",
          "explanation": "Cần làm rõ yêu cầu và xin phê duyệt trước khi cam kết. Không biến một đề xuất thành điều kiện đã được chấp thuận.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-6-q2",
          "prompt": "Ví dụ nào là nhượng bộ có điều kiện?",
          "choices": [
            {
              "id": "A",
              "text": "Giảm thêm bất cứ khi nào khách hỏi"
            },
            {
              "id": "B",
              "text": "Nếu phạm vi được điều chỉnh như đã thống nhất, hai bên xem lại mức phí tương ứng"
            },
            {
              "id": "C",
              "text": "Hứa tặng mọi dịch vụ"
            },
            {
              "id": "D",
              "text": "Nói đây là giá cuối dù vẫn có thể giảm"
            }
          ],
          "correct_choice_id": "B",
          "explanation": "Trao đổi có điều kiện gắn thay đổi giá với thay đổi phạm vi hoặc một cam kết cụ thể, thay vì giảm vô điều kiện.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-6-q3",
          "prompt": "Hai bên chưa thống nhất phạm vi triển khai. Trước khi chốt, điều gì cần làm?",
          "choices": [
            {
              "id": "A",
              "text": "Bỏ qua để ký nhanh"
            },
            {
              "id": "B",
              "text": "Ghi chung chung “đầy đủ tính năng”"
            },
            {
              "id": "C",
              "text": "Dùng điều khoản mà khách chưa đọc"
            },
            {
              "id": "D",
              "text": "Xác nhận phạm vi, trách nhiệm, mốc thực hiện và phần còn chờ duyệt"
            }
          ],
          "correct_choice_id": "D",
          "explanation": "Làm rõ phạm vi và trách nhiệm giúp giảm kỳ vọng khác nhau khi bàn giao. Các điểm chưa thống nhất cần được ghi rõ.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-6-q4",
          "prompt": "Đâu là cách dùng phương án thay thế hợp lý?",
          "choices": [
            {
              "id": "A",
              "text": "Chuẩn bị lựa chọn khả thi nếu chưa đạt thỏa thuận, không bịa đối tác khác để gây sức ép"
            },
            {
              "id": "B",
              "text": "Tạo thông tin có người mua khác dù không có"
            },
            {
              "id": "C",
              "text": "Dọa ngừng hỗ trợ ngay"
            },
            {
              "id": "D",
              "text": "Đồng ý mọi điều kiện vì sợ mất khách"
            }
          ],
          "correct_choice_id": "A",
          "explanation": "Phương án thay thế giúp ra quyết định có chuẩn bị. Không cần tạo áp lực bằng thông tin sai.",
          "source_ref": "bien-soan-mvp"
        }
      ],
      "day": 6,
      "content_source_ref": "canva-7ngay"
    },
    {
      "lesson_id": "day-7",
      "title": "Chăm sóc sau bán",
      "level": "advanced",
      "objective": "Bàn giao đúng cam kết, xử lý phản hồi và theo sát đến khi có kết quả.",
      "summary": "Sau giao dịch, bàn giao nhu cầu, phạm vi và cam kết đã được duyệt cho đầu mối phụ trách. Thống nhất cách liên hệ và mốc cập nhật. Khi có phản hồi, xác nhận vấn đề, người xử lý và thời điểm phản hồi; không tự hứa kết quả vượt khả năng. Lưu điều đã giải quyết cùng việc còn mở để khách không phải nhắc lại từ đầu.",
      "video": {
        "status": "pending",
        "url": null,
        "caption_url": null,
        "aspect_ratio": "9:16"
      },
      "quiz": [
        {
          "question_id": "day-7-q1",
          "prompt": "Gói bàn giao từ sales sang triển khai cần có gì?",
          "choices": [
            {
              "id": "A",
              "text": "Nhu cầu, phạm vi, cam kết đã duyệt, đầu mối, mốc và vấn đề chưa giải quyết"
            },
            {
              "id": "B",
              "text": "Chỉ tên khách và số tiền"
            },
            {
              "id": "C",
              "text": "Mọi lời hứa dù chưa được duyệt"
            },
            {
              "id": "D",
              "text": "Chỉ các điểm tích cực"
            }
          ],
          "correct_choice_id": "A",
          "explanation": "Bàn giao đầy đủ giúp đội triển khai hiểu kỳ vọng và xử lý các khoảng trống sớm. Không che phần còn chưa thống nhất.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-7-q2",
          "prompt": "Khách phản ánh một vấn đề sau giao dịch. Phản hồi đầu tiên phù hợp?",
          "choices": [
            {
              "id": "A",
              "text": "Nói đã bán xong nên không liên quan"
            },
            {
              "id": "B",
              "text": "Đổ lỗi ngay cho đội triển khai"
            },
            {
              "id": "C",
              "text": "Ghi nhận cụ thể, xác nhận đầu mối xử lý và thời điểm cập nhật"
            },
            {
              "id": "D",
              "text": "Hứa chắc chắn xử lý trong ngày dù chưa kiểm tra"
            }
          ],
          "correct_choice_id": "C",
          "explanation": "Chủ động ghi nhận và phối hợp giúp phản hồi có người chịu trách nhiệm. Chưa nên hứa kết quả khi chưa biết khả năng xử lý.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-7-q3",
          "prompt": "Đầu mối phụ trách chưa phản hồi đúng hẹn. Sales nên làm gì?",
          "choices": [
            {
              "id": "A",
              "text": "Im lặng chờ khách nhắc"
            },
            {
              "id": "B",
              "text": "Theo sát nội bộ, cập nhật tình trạng thật và hẹn mốc tiếp theo có căn cứ"
            },
            {
              "id": "C",
              "text": "Báo khách vấn đề đã xong"
            },
            {
              "id": "D",
              "text": "Xóa yêu cầu để tránh quá hạn"
            }
          ],
          "correct_choice_id": "B",
          "explanation": "Cập nhật trung thực giúp khách biết vấn đề vẫn được theo sát. Không đánh dấu hoàn tất khi chưa có xác nhận.",
          "source_ref": "bien-soan-mvp"
        },
        {
          "question_id": "day-7-q4",
          "prompt": "Khi muốn nhờ khách giới thiệu người quen, cách nào phù hợp?",
          "choices": [
            {
              "id": "A",
              "text": "Tự lấy danh bạ của khách"
            },
            {
              "id": "B",
              "text": "Thúc ép để đổi lấy hỗ trợ"
            },
            {
              "id": "C",
              "text": "Liên hệ người quen khi chưa biết họ có muốn trao đổi"
            },
            {
              "id": "D",
              "text": "Hỏi khách có sẵn lòng giới thiệu sau khi đã giải quyết nhu cầu hỗ trợ"
            }
          ],
          "correct_choice_id": "D",
          "explanation": "Lời giới thiệu nên tự nguyện. Chăm sóc đang cần không nên bị dùng làm điều kiện để ép khách giới thiệu.",
          "source_ref": "bien-soan-mvp"
        }
      ],
      "day": 7,
      "content_source_ref": "canva-7ngay"
    }
  ]
};
